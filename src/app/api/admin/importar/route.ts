import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { verificarAcessoAdmin } from "@/lib/admin-auth";
import {
  extrairProvaComGemini,
  gerarComentarioCirurgicoComGemini,
  type TaxonomiaDisciplina,
} from "@/lib/importador/gemini-extractor";
import { detectarConflitoComentario } from "@/lib/importador/comentario-validator";
import { gerarHashEnunciado } from "@/lib/importador/hash";
import type { Database } from "@/types/database";
import { createHash } from "node:crypto";
import { isFonteProva, urlHttpsValida } from "@/lib/direitos";

export const maxDuration = 120;

export async function POST(request: Request) {
  const auth = await verificarAcessoAdmin();
  if (!auth.autorizado) {
    return NextResponse.json({ error: auth.motivo }, { status: 403 });
  }

  try {
    const formData = await request.formData();

    const provaPdf = formData.get("provaPdf");
    const gabaritoPdf = formData.get("gabaritoPdf");
    const bancaId = String(formData.get("bancaId") ?? "").trim();
    const orgao = String(formData.get("orgao") ?? "").trim();
    const cargo = String(formData.get("cargo") ?? "").trim();
    const caderno = String(formData.get("caderno") ?? "Unico").trim() || "Unico";
    const nivelRaw = String(formData.get("nivel") ?? "medio").trim();
    const ano = Number(formData.get("ano"));
    const fonteTipoRaw = String(formData.get("fonteTipo") ?? "").trim();
    const urlOficialProva = String(
      formData.get("urlOficialProva") ?? ""
    ).trim();
    const urlOficialGabarito = String(
      formData.get("urlOficialGabarito") ?? ""
    ).trim();
    const disciplinaFocoSlug = String(formData.get("disciplinaFocoSlug") ?? "").trim();
    const descobertaVia =
      String(formData.get("descobertaVia") ?? "").trim() || null;

    const questaoInicioRaw = String(formData.get("questaoInicio") ?? "").trim();
    const questaoFimRaw = String(formData.get("questaoFim") ?? "").trim();
    const questaoInicio =
      questaoInicioRaw && !Number.isNaN(Number(questaoInicioRaw))
        ? Number(questaoInicioRaw)
        : null;
    const questaoFim =
      questaoFimRaw && !Number.isNaN(Number(questaoFimRaw))
        ? Number(questaoFimRaw)
        : null;

    if (!(provaPdf instanceof File) || !(gabaritoPdf instanceof File)) {
      return NextResponse.json(
        { error: "Envie os dois arquivos PDF (prova e gabarito)." },
        { status: 400 }
      );
    }

    if (!bancaId || !orgao || !ano || Number.isNaN(ano)) {
      return NextResponse.json(
        { error: "Preencha banca, órgão e ano válidos." },
        { status: 400 }
      );
    }

    if (
      !isFonteProva(fonteTipoRaw) ||
      !urlHttpsValida(urlOficialProva) ||
      !urlHttpsValida(urlOficialGabarito)
    ) {
      return NextResponse.json(
        {
          error:
            "Informe a fonte oficial e as URLs HTTPS oficiais da prova e do gabarito. Agregadores devem ser usados apenas para descoberta.",
        },
        { status: 400 }
      );
    }

    if (questaoInicio && questaoFim && questaoInicio > questaoFim) {
      return NextResponse.json(
        { error: "A questão inicial não pode ser maior que a questão final." },
        { status: 400 }
      );
    }

    const nivel =
      nivelRaw === "fundamental" ||
      nivelRaw === "medio" ||
      nivelRaw === "superior"
        ? nivelRaw
        : "medio";

    const supabase = createAdminClient();

    // 1. Buscar banca e taxonomia oficial
    const [bancaRes, discRes, assRes] = await Promise.all([
      supabase
        .from("bancas")
        .select("id, sigla, nome")
        .eq("id", bancaId)
        .single(),
      supabase
        .from("disciplinas")
        .select("id, nome, slug")
        .eq("ativa", true)
        .order("ordem"),
      supabase
        .from("assuntos")
        .select("id, disciplina_id, nome, slug")
        .eq("ativa", true)
        .order("ordem"),
    ]);

    if (bancaRes.error || !bancaRes.data) {
      return NextResponse.json(
        { error: "Banca selecionada não encontrada." },
        { status: 400 }
      );
    }

    const disciplinas = discRes.data ?? [];
    const assuntos = assRes.data ?? [];

    const disciplinasParaIA = disciplinaFocoSlug
      ? disciplinas.filter((d) => d.slug === disciplinaFocoSlug || d.slug === "outras")
      : disciplinas;
    const taxonomia: TaxonomiaDisciplina[] = disciplinasParaIA.map((d) => ({
      id: d.id,
      nome: d.nome,
      slug: d.slug,
      assuntos: assuntos
        .filter((a) => a.disciplina_id === d.id)
        .map((a) => ({ id: a.id, nome: a.nome, slug: a.slug })),
    }));

    const disciplinaPorSlug = new Map(disciplinas.map((d) => [d.slug, d.id]));
    const fallbackDisciplinaId =
      disciplinaPorSlug.get("outras") ?? disciplinas[0]?.id;

    const assuntoPorChave = new Map(
      assuntos.map((a) => [`${a.disciplina_id}:${a.slug}`, a.id])
    );

    const provaBytes = Buffer.from(await provaPdf.arrayBuffer());
    const gabaritoBytes = Buffer.from(await gabaritoPdf.arrayBuffer());
    const hashPdfProva = createHash("sha256").update(provaBytes).digest("hex");
    const hashPdfGabarito = createHash("sha256")
      .update(gabaritoBytes)
      .digest("hex");
    const proveniencia = {
      fonte_tipo: fonteTipoRaw,
      url_oficial_prova: urlOficialProva,
      url_oficial_gabarito: urlOficialGabarito,
      baixado_em: new Date().toISOString(),
      hash_pdf_prova: hashPdfProva,
      hash_pdf_gabarito: hashPdfGabarito,
      descoberta_via: descobertaVia,
    };

    const tituloProva = `${orgao}${cargo ? ` - ${cargo}` : ""} (${bancaRes.data.sigla} ${ano})`;

    // 2. Reutilizar prova existente (se estiver importando em lotes/faixas) ou criar nova
    const { data: provaExistente } = await supabase
      .from("provas")
      .select("*")
      .eq("banca_id", bancaId)
      .eq("titulo", tituloProva)
      .eq("caderno", caderno)
      .eq("ano", ano)
      .maybeSingle();

    let prova = provaExistente;

    if (prova) {
      const hashDivergente =
        (prova.hash_pdf_prova && prova.hash_pdf_prova !== hashPdfProva) ||
        (prova.hash_pdf_gabarito &&
          prova.hash_pdf_gabarito !== hashPdfGabarito);

      if (hashDivergente) {
        return NextResponse.json(
          {
            error:
              "Os PDFs enviados divergem dos arquivos já registrados para esta prova. Confira o caderno oficial antes de importar outro lote.",
          },
          { status: 409 }
        );
      }

      const { data: provaAtualizada, error: provenienciaErr } = await supabase
        .from("provas")
        .update(proveniencia)
        .eq("id", prova.id)
        .select("*")
        .single();

      if (provenienciaErr || !provaAtualizada) {
        throw new Error(
          `Erro ao registrar proveniência: ${provenienciaErr?.message}`
        );
      }

      prova = provaAtualizada;
    }

    if (!prova) {
      const timestamp = Date.now();
      const baseFolder = `${ano}/${bancaRes.data.sigla.toLowerCase().replace(/\s+/g, "-")}/${timestamp}`;
      const provaStoragePath = `${baseFolder}/prova.pdf`;
      const gabaritoStoragePath = `${baseFolder}/gabarito.pdf`;

      const [upProva, upGabarito] = await Promise.all([
        supabase.storage
          .from("provas-pdfs")
          .upload(provaStoragePath, provaBytes, {
            contentType: "application/pdf",
            upsert: false,
          }),
        supabase.storage
          .from("provas-pdfs")
          .upload(gabaritoStoragePath, gabaritoBytes, {
            contentType: "application/pdf",
            upsert: false,
          }),
      ]);

      if (upProva.error) {
        throw new Error(`Erro ao salvar PDF da prova: ${upProva.error.message}`);
      }
      if (upGabarito.error) {
        throw new Error(
          `Erro ao salvar PDF do gabarito: ${upGabarito.error.message}`
        );
      }

      const { data: concurso, error: concursoErr } = await supabase
        .from("concursos")
        .insert({
          nome: tituloProva,
          orgao,
          cargo: cargo || null,
          ano,
          banca_id: bancaId,
        })
        .select("id")
        .single();

      if (concursoErr || !concurso) {
        throw new Error(`Erro ao criar concurso: ${concursoErr?.message}`);
      }

      const { data: novaProva, error: provaErr } = await supabase
        .from("provas")
        .insert({
          concurso_id: concurso.id,
          banca_id: bancaId,
          titulo: tituloProva,
          caderno,
          ano,
          nivel,
          pdf_prova_path: provaStoragePath,
          pdf_gabarito_path: gabaritoStoragePath,
          ...proveniencia,
          status_importacao: "processando",
        })
        .select("*")
        .single();

      if (provaErr || !novaProva) {
        throw new Error(`Erro ao criar registro da prova: ${provaErr?.message}`);
      }

      prova = novaProva;
    }

    // 3. Chamar Gemini para extração estruturada
    let resultado;
    try {
      resultado = await extrairProvaComGemini({
        provaPdfBase64: provaBytes.toString("base64"),
        gabaritoPdfBase64: gabaritoBytes.toString("base64"),
        bancaSigla: bancaRes.data.sigla,
        orgao,
        cargo: cargo || undefined,
        ano,
        caderno,
        questaoInicio,
        questaoFim,
        taxonomia,
      });
    } catch (aiErr) {
      const msg =
        aiErr instanceof Error ? aiErr.message : "Falha na leitura com Gemini.";
      await supabase
        .from("provas")
        .update({
          status_importacao: "erro",
          observacoes_importacao: msg,
        })
        .eq("id", prova.id);
      throw new Error(msg);
    }

    // 4. Salvar textos de apoio
    const textoApoioMapa = new Map<string, string>();
    const textoApoioConteudoPorId = new Map<string, string>();
    if (resultado.textos_apoio.length > 0) {
      for (const ta of resultado.textos_apoio) {
        const { data: insertedTa } = await supabase
          .from("textos_apoio")
          .insert({
            prova_id: prova.id,
            titulo: ta.titulo || null,
            conteudo: ta.conteudo,
            fonte: ta.fonte || null,
            status_direitos: "pendente",
            tratamento: "pendente",
          })
          .select("id")
          .single();

        if (insertedTa) {
          textoApoioMapa.set(ta.codigo, insertedTa.id);
          textoApoioConteudoPorId.set(insertedTa.id, ta.conteudo);
        }
      }
    }

    // 5. Deduplicar por hash_enunciado e preparar inserts em 'em_revisao'
    const candidatos = resultado.questoes.map((q) => {
      const hash = gerarHashEnunciado(q.enunciado);
      const discId =
        disciplinaPorSlug.get(q.disciplina_slug) ?? fallbackDisciplinaId;
      const assId = discId
        ? assuntoPorChave.get(`${discId}:${q.assunto_slug}`) ?? null
        : null;

      const errosObj: Record<string, string> = {};
      for (const item of q.erros_alternativas ?? []) {
        if (item.letra && item.motivo) {
          errosObj[item.letra] = item.motivo;
        }
      }

      const row: Database["public"]["Tables"]["questoes"]["Insert"] = {
        prova_id: prova.id,
        banca_id: bancaId,
        disciplina_id: discId,
        assunto_id: assId,
        texto_apoio_id: q.texto_apoio_codigo
          ? textoApoioMapa.get(q.texto_apoio_codigo) ?? null
          : null,
        numero_na_prova: q.numero,
        ano,
        tipo: q.tipo,
        enunciado: q.enunciado,
        alternativas: q.alternativas,
        gabarito: q.gabarito,
        anulada: q.anulada,
        possui_imagem: q.possui_imagem,
        comentario_professor: q.comentario_professor || null,
        erros_alternativas:
          Object.keys(errosObj).length > 0 ? errosObj : null,
        dificuldade: q.dificuldade,
        classificacao_confianca: Math.max(0, Math.min(1, q.classificacao_confianca ?? 0)),
        classificacao_status:
          q.disciplina_slug === "outras" || (q.classificacao_confianca ?? 0) < 0.7
            ? "pendente"
            : "sugerida",
        classificacao_justificativa: q.classificacao_justificativa || null,
        status: q.anulada ? "anulada" : "em_revisao",
        hash_enunciado: hash,
      };

      return row;
    });

    const hashes = candidatos.map((c) => c.hash_enunciado);
    const { data: existentes } = await supabase
      .from("questoes")
      .select("hash_enunciado")
      .in("hash_enunciado", hashes);

    const hashesExistentes = new Set(
      (existentes ?? []).map((e) => e.hash_enunciado)
    );

    // Também remove duplicatas dentro do próprio lote retornado pela IA
    const vistosNoLote = new Set<string>();
    const novasQuestoes = candidatos.filter((c) => {
      if (hashesExistentes.has(c.hash_enunciado) || vistosNoLote.has(c.hash_enunciado)) {
        return false;
      }
      vistosNoLote.add(c.hash_enunciado);
      return true;
    });

    // Trava 2: Auto-correção cirúrgica caso algum comentário contradiga o gabarito oficial
    const disciplinaNomePorId = new Map(disciplinas.map((d) => [d.id, d.nome]));
    const questoesEmConflito = novasQuestoes
      .filter((q) =>
        detectarConflitoComentario({
          tipo: q.tipo ?? "multipla_escolha",
          gabarito: q.gabarito,
          anulada: q.anulada,
          comentario: q.comentario_professor,
        })
      )
      .slice(0, 8);

    let conflitosCorrigidos = 0;
    if (questoesEmConflito.length > 0) {
      await Promise.all(
        questoesEmConflito.map(async (q) => {
          try {
            const revisado = await gerarComentarioCirurgicoComGemini({
              bancaSigla: bancaRes.data.sigla,
              disciplinaNome: disciplinaNomePorId.get(q.disciplina_id),
              textoApoio: q.texto_apoio_id
                ? textoApoioConteudoPorId.get(q.texto_apoio_id) ?? null
                : null,
              enunciado: q.enunciado,
              tipo: q.tipo ?? "multipla_escolha",
              alternativas: q.alternativas,
              gabarito: q.gabarito,
              anulada: Boolean(q.anulada),
            });
            q.comentario_professor = revisado.comentario_professor;
            q.erros_alternativas = revisado.erros_alternativas;
            conflitosCorrigidos += 1;
          } catch {
            // Se falhar a auto-correção, mantém para revisão visual na tela admin
          }
        })
      );
    }

    if (novasQuestoes.length > 0) {
      const { error: qErr } = await supabase
        .from("questoes")
        .insert(novasQuestoes);

      if (qErr) {
        throw new Error(`Erro ao salvar questões extraídas: ${qErr.message}`);
      }
    }

    // 6. Buscar todas as questões e textos de apoio acumulados desta prova
    const [todasQuestoesRes, todosTextosRes] = await Promise.all([
      supabase
        .from("questoes")
        .select(
          "id, numero_na_prova, tipo, disciplina_id, assunto_id, classificacao_confianca, classificacao_status, classificacao_justificativa, texto_apoio_id, enunciado, alternativas, gabarito, anulada, possui_imagem, comentario_professor, status"
        )
        .eq("prova_id", prova.id)
        .order("numero_na_prova", { ascending: true }),
      supabase
        .from("textos_apoio")
        .select("id, titulo, conteudo, fonte, status_direitos, fonte_url, tratamento")
        .eq("prova_id", prova.id),
    ]);

    const todasQuestoes = todasQuestoesRes.data ?? [];
    const comImagem = novasQuestoes.filter((q) => q.possui_imagem).length;
    const anuladas = novasQuestoes.filter((q) => q.anulada).length;

    await supabase
      .from("provas")
      .update({
        status_importacao: "em_revisao",
        total_questoes_extraidas: todasQuestoes.length,
        observacoes_importacao: `Total na prova: ${todasQuestoes.length} questões (último lote: +${novasQuestoes.length} novas, ${candidatos.length - novasQuestoes.length} duplicadas, ${comImagem} com imagem).`,
      })
      .eq("id", prova.id);

    return NextResponse.json({
      prova: {
        ...prova,
        status_importacao: "em_revisao",
        total_questoes_extraidas: todasQuestoes.length,
      },
      resumo: {
        totalExtraidas: candidatos.length,
        inseridas: novasQuestoes.length,
        duplicadas: candidatos.length - novasQuestoes.length,
        comImagem,
        anuladas,
        conflitosCorrigidos,
      },
      questoes: todasQuestoes,
      textosApoio: todosTextosRes.data ?? [],
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Erro interno na importação.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
