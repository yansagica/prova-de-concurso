import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import type { SimuladoCatalogo, Questao } from "@/data/mock-simulados";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      provaId?: string;
      bancaSlug?: string;
      disciplinaSlug?: string;
      quantidade?: number;
      modo?: "erros";
    };

    const supabase = await createClient();

    // Verificar se usuário está logado e qual o plano
    const {
      data: { user },
    } = await supabase.auth.getUser();

    let isPro = false;
    if (user) {
      const { data: perfil } = await supabase
        .from("perfis")
        .select("plano, plano_expira_em, is_admin")
        .eq("id", user.id)
        .maybeSingle();

      if (perfil) {
        isPro =
          perfil.is_admin ||
          (perfil.plano !== "free" &&
            (!perfil.plano_expira_em ||
              new Date(perfil.plano_expira_em) > new Date()));
      }
    }

    const quantidade = isPro
      ? Math.min(Math.max(Number(body.quantidade) || 200, 5), 200)
      : Math.min(Math.max(Number(body.quantidade) || 20, 5), 20);

    const [bancasRes, discRes] = await Promise.all([
      supabase.from("bancas").select("id, sigla, slug").eq("ativa", true),
      supabase.from("disciplinas").select("id, nome, slug").eq("ativa", true),
    ]);

    const bancas = bancasRes.data ?? [];
    const disciplinas = discRes.data ?? [];

    const bancaPorSlug = new Map(bancas.map((b) => [b.slug, b]));
    const bancaPorId = new Map(bancas.map((b) => [b.id, b]));
    const discPorSlug = new Map(disciplinas.map((d) => [d.slug, d]));
    const discPorId = new Map(disciplinas.map((d) => [d.id, d]));

    let query = supabase
      .from("questoes_publicas")
      .select(
        "id, prova_id, banca_id, disciplina_id, assunto_id, texto_apoio_id, numero_na_prova, ano, tipo, enunciado, alternativas, gabarito, anulada, possui_imagem, comentario_professor, erros_alternativas, dificuldade"
      )
      .order("numero_na_prova", { ascending: true })
      .limit(quantidade);

    let titulo = "Simulado Personalizado";
    let bancaLabel = "Múltiplas Bancas";
    let disciplinaLabel = "Geral";

    if (body.modo === "erros") {
      if (!user) {
        return NextResponse.json(
          { error: "Faça login para refazer suas questões erradas." },
          { status: 401 }
        );
      }
      if (!isPro) {
        return NextResponse.json(
          { error: "Recurso exclusivo para assinantes PRO." },
          { status: 403 }
        );
      }

      const { data: historicoRespostas } = await supabase
        .from("respostas_usuarios")
        .select("questao_id, acertou")
        .eq("user_id", user.id)
        .order("respondido_em", { ascending: false })
        .limit(500);

      // Considerar apenas o resultado mais recente de cada questão
      const ultimoStatusPorQuestao = new Map<string, boolean>();
      for (const r of historicoRespostas ?? []) {
        if (!ultimoStatusPorQuestao.has(r.questao_id)) {
          ultimoStatusPorQuestao.set(r.questao_id, r.acertou);
        }
      }

      const questoesErrosIds = Array.from(ultimoStatusPorQuestao.entries())
        .filter(([, acertou]) => !acertou)
        .map(([questaoId]) => questaoId);

      if (questoesErrosIds.length === 0) {
        return NextResponse.json(
          { error: "Você ainda não possui questões erradas para revisar." },
          { status: 404 }
        );
      }

      query = query.in("id", questoesErrosIds);
      titulo = "Caderno de Erros — Revisão";
      bancaLabel = "Questões Erradas";
      disciplinaLabel = "Revisão";
    }

    if (body.provaId) {
      query = query.eq("prova_id", body.provaId);
      const { data: provaInfo } = await supabase
        .from("provas")
        .select("titulo, banca_id")
        .eq("id", body.provaId)
        .maybeSingle();
      if (provaInfo) {
        titulo = provaInfo.titulo;
        bancaLabel = bancaPorId.get(provaInfo.banca_id)?.sigla ?? "Banca";
      }
    }

    if (body.bancaSlug && body.bancaSlug !== "todas") {
      const b = bancaPorSlug.get(body.bancaSlug);
      if (b) {
        query = query.eq("banca_id", b.id);
        bancaLabel = b.sigla;
        if (!body.provaId) {
          titulo = `Simulado ${b.sigla}`;
        }
      }
    }

    if (body.disciplinaSlug && body.disciplinaSlug !== "todas") {
      const d = discPorSlug.get(body.disciplinaSlug);
      if (d) {
        query = query.eq("disciplina_id", d.id);
        disciplinaLabel = d.nome;
        if (!body.provaId) {
          titulo = `${d.nome}${bancaLabel !== "Múltiplas Bancas" ? ` (${bancaLabel})` : ""}`;
        }
      }
    }

    const { data: questoesRaw, error: qErr } = await query;
    if (qErr) throw qErr;

    const lista = questoesRaw ?? [];
    if (lista.length === 0) {
      return NextResponse.json(
        {
          error:
            "Nenhuma questão ativa encontrada para esse filtro ainda. Publique uma prova em /admin/importar ou escolha outro filtro.",
        },
        { status: 404 }
      );
    }

    // Buscar textos de apoio e mídias referenciadas
    const textosIds = Array.from(
      new Set(
        lista
          .map((q) => q.texto_apoio_id)
          .filter((id): id is string => Boolean(id))
      )
    );

    const questoesIds = lista.map((q) => q.id);
    const { data: midiasRows } = await supabase
      .from("questao_midias")
      .select("id, questao_id, tipo, storage_path, legenda, ordem")
      .in("questao_id", questoesIds)
      .order("ordem", { ascending: true });

    const midiasPorQuestao = new Map<
      string,
      Array<{ id: string; url: string; tipo: string; legenda?: string | null }>
    >();

    for (const m of midiasRows ?? []) {
      const { data: pub } = supabase.storage
        .from("questoes-midias")
        .getPublicUrl(m.storage_path);
      const arr = midiasPorQuestao.get(m.questao_id) ?? [];
      arr.push({
        id: m.id,
        url: pub.publicUrl,
        tipo: m.tipo,
        legenda: m.legenda,
      });
      midiasPorQuestao.set(m.questao_id, arr);
    }

    const textosMap = new Map<string, string>();
    if (textosIds.length > 0) {
      const { data: textos } = await supabase
        .from("textos_apoio")
        .select("id, titulo, conteudo, fonte")
        .in("id", textosIds);

      for (const t of textos ?? []) {
        const bloco = [
          t.titulo ? `${t.titulo}\n` : "",
          t.conteudo,
          t.fonte ? `\nFonte: ${t.fonte}` : "",
        ]
          .join("")
          .trim();
        textosMap.set(t.id, bloco);
      }
    }

    const questoesFormatadas: Questao[] = lista.map((q, idx) => {
      const bSigla = bancaPorId.get(q.banca_id)?.sigla ?? bancaLabel;
      const dNome = discPorId.get(q.disciplina_id)?.nome ?? disciplinaLabel;

      return {
        id: q.id,
        numero: q.numero_na_prova ?? idx + 1,
        banca: bSigla,
        orgao: titulo,
        ano: q.ano,
        disciplina: dNome,
        assunto: q.tipo === "certo_errado" ? "Certo / Errado" : "Múltipla Escolha",
        textoApoio: q.texto_apoio_id
          ? textosMap.get(q.texto_apoio_id)
          : undefined,
        enunciado: q.enunciado,
        midias: midiasPorQuestao.get(q.id),
        alternativas: q.alternativas as Questao["alternativas"],
        gabarito: q.gabarito as Questao["gabarito"],
        comentarioProfessor:
          q.comentario_professor ??
          "Comentário completo exclusivo para assinantes PRO.",
        errosAlternativas: q.erros_alternativas ?? {},
      };
    });

    const simulado: SimuladoCatalogo = {
      slug: body.provaId ? `prova-${body.provaId}` : "praticar",
      titulo,
      subtitulo: `${questoesFormatadas.length} questões oficiais do banco`,
      banca: bancaLabel,
      orgao: titulo,
      cargo: "Geral",
      nivel: "Superior",
      disciplinaPrincipal: disciplinaLabel,
      totalQuestoes: questoesFormatadas.length,
      tempoMinutos: Math.max(15, questoesFormatadas.length * 2),
      realizacoes: 1,
      tags: [bancaLabel, disciplinaLabel],
      questoes: questoesFormatadas,
    };

    return NextResponse.json({
      simulado,
      isPro,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Erro ao gerar simulado.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
