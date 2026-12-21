import { NextResponse } from "next/server";
import { createAdminClient, createClient } from "@/lib/supabase/server";
import { gerarQuestoesIneditasComGemini } from "@/lib/importador/gerador-ineditas";
import { gerarHashEnunciado } from "@/lib/importador/hash";

export const maxDuration = 60;

const LIMITE_DIARIO_PRO = 2;
const LIMITE_DIARIO_ADMIN = 20;

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: "Faça login para usar o Gerador de Questões com IA." },
        { status: 401 }
      );
    }

    const adminSb = createAdminClient();

    const { data: perfil } = await adminSb
      .from("perfis")
      .select(
        "id, plano, plano_expira_em, is_admin, ia_geracoes_hoje_count, ia_geracoes_hoje_data"
      )
      .eq("id", user.id)
      .single();

    const isPro = Boolean(
      perfil &&
        (perfil.is_admin ||
          (perfil.plano !== "free" &&
            (!perfil.plano_expira_em ||
              new Date(perfil.plano_expira_em) > new Date())))
    );

    if (!isPro) {
      return NextResponse.json(
        {
          error:
            "O Gerador de Questões Inéditas com IA é exclusivo para assinantes PRO.",
        },
        { status: 403 }
      );
    }

    // Verificar cota diária
    const hoje = new Date().toISOString().slice(0, 10);
    const mesmaData = perfil?.ia_geracoes_hoje_data === hoje;
    const usadasHoje = mesmaData ? (perfil?.ia_geracoes_hoje_count ?? 0) : 0;
    const limiteDia = perfil?.is_admin ? LIMITE_DIARIO_ADMIN : LIMITE_DIARIO_PRO;

    if (usadasHoje >= limiteDia) {
      return NextResponse.json(
        {
          error: `Você atingiu o limite diário de ${limiteDia} gerações inéditas com IA. Volte amanhã ou treine nas Provas Oficiais ilimitadas!`,
        },
        { status: 429 }
      );
    }

    const body = (await request.json()) as {
      bancaId: string;
      disciplinaId: string;
      assuntoId?: string | null;
      quantidade?: number;
      nivel?: "fundamental" | "medio" | "superior";
    };

    const quantidade = Math.min(Math.max(Number(body.quantidade) || 10, 5), 20);
    const nivel =
      body.nivel === "fundamental" ||
      body.nivel === "medio" ||
      body.nivel === "superior"
        ? body.nivel
        : "superior";

    const [bancaRes, discRes, assRes] = await Promise.all([
      adminSb
        .from("bancas")
        .select("id, sigla, estilo")
        .eq("id", body.bancaId)
        .single(),
      adminSb
        .from("disciplinas")
        .select("id, nome")
        .eq("id", body.disciplinaId)
        .single(),
      body.assuntoId
        ? adminSb
            .from("assuntos")
            .select("id, nome")
            .eq("id", body.assuntoId)
            .maybeSingle()
        : Promise.resolve({ data: null }),
    ]);

    if (bancaRes.error || !bancaRes.data) {
      return NextResponse.json({ error: "Banca inválida." }, { status: 400 });
    }
    if (discRes.error || !discRes.data) {
      return NextResponse.json(
        { error: "Disciplina inválida." },
        { status: 400 }
      );
    }

    const { questoes, modeloUtilizado } = await gerarQuestoesIneditasComGemini({
      bancaSigla: bancaRes.data.sigla,
      bancaEstilo: bancaRes.data.estilo,
      disciplinaNome: discRes.data.nome,
      assuntoNome: assRes.data?.nome ?? null,
      quantidade,
      nivel,
    });

    // Salvar no banco em categoria separada (origem = 'ia_inedita')
    const anoAtual = new Date().getFullYear();
    const registros = questoes.map((q) => ({
      banca_id: bancaRes.data.id,
      disciplina_id: discRes.data.id,
      assunto_id: assRes.data?.id ?? null,
      numero_na_prova: q.numero,
      ano: anoAtual,
      tipo: q.tipo,
      origem: "ia_inedita" as const,
      enunciado: q.enunciado,
      alternativas: q.alternativas,
      gabarito: q.gabarito,
      anulada: false,
      possui_imagem: false,
      comentario_professor: q.comentario_professor,
      dificuldade: q.dificuldade,
      fundamento_normativo: q.fundamento_normativo,
      gerado_por_modelo: modeloUtilizado,
      // A questão é entregue ao usuário que gerou, mas só entra no banco
      // público depois de revisão administrativa.
      status: "em_revisao" as const,
      hash_enunciado: gerarHashEnunciado(q.enunciado),
    }));

    const hashes = registros.map((r) => r.hash_enunciado);
    const { data: existentes } = await adminSb
      .from("questoes")
      .select("hash_enunciado")
      .in("hash_enunciado", hashes);

    const hashesExistentes = new Set(
      (existentes ?? []).map((e) => e.hash_enunciado)
    );
    const novas = registros.filter(
      (r) => !hashesExistentes.has(r.hash_enunciado)
    );

    if (novas.length > 0) {
      await adminSb.from("questoes").insert(novas);
    }

    // Atualizar cota diária do usuário
    await adminSb
      .from("perfis")
      .update({
        ia_geracoes_hoje_count: usadasHoje + 1,
        ia_geracoes_hoje_data: hoje,
      })
      .eq("id", user.id);

    return NextResponse.json({
      titulo: `Simulado Inédito ${bancaRes.data.sigla} • ${discRes.data.nome}`,
      banca: bancaRes.data.sigla,
      disciplina: discRes.data.nome,
      questoes,
      cotaRestante: Math.max(0, limiteDia - (usadasHoje + 1)),
      modeloUtilizado,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Erro ao gerar questões inéditas.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
