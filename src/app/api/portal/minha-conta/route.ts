import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (!user) {
      console.error("[minha-conta] getUser falhou:", authError?.message ?? "sem sessão");
      return NextResponse.json(
        { error: "Usuário não autenticado." },
        { status: 401 }
      );
    }

    const [perfilRes, respostasRes, disciplinasRes] = await Promise.all([
      supabase
        .from("perfis")
        .select("id, nome, email, plano, plano_expira_em, is_admin, created_at")
        .eq("id", user.id)
        .maybeSingle(),
      supabase
        .from("respostas_usuarios")
        .select("id, questao_id, alternativa_marcada, acertou, respondido_em")
        .eq("user_id", user.id)
        .order("respondido_em", { ascending: false })
        .limit(500),
      supabase.from("disciplinas").select("id, nome").eq("ativa", true),
    ]);

    const perfil = perfilRes.data;
    const respostas = respostasRes.data ?? [];
    const discMap = new Map(
      (disciplinasRes.data ?? []).map((d) => [d.id, d.nome])
    );

    const totalRespondidas = respostas.length;
    const totalAcertos = respostas.filter((r) => r.acertou).length;
    const totalErros = totalRespondidas - totalAcertos;
    const taxaAcerto =
      totalRespondidas > 0
        ? Math.round((totalAcertos / totalRespondidas) * 100)
        : 0;

    // Buscar detalhes das questões respondidas para montar desempenho por disciplina e Caderno de Erros
    const questoesIds = Array.from(
      new Set(respostas.map((r) => r.questao_id))
    );

    let porDisciplina: Array<{
      disciplina: string;
      total: number;
      acertos: number;
      taxa: number;
    }> = [];

    let cadernoErros: Array<{
      questaoId: string;
      enunciado: string;
      disciplina: string;
      ano: number;
      alternativaMarcada: string;
      gabarito: string;
      respondidoEm: string;
    }> = [];

    if (questoesIds.length > 0) {
      const { data: questoes } = await supabase
        .from("questoes_publicas")
        .select("id, enunciado, disciplina_id, ano, gabarito")
        .in("id", questoesIds);

      const qMap = new Map((questoes ?? []).map((q) => [q.id, q]));

      // Agrupar por disciplina
      const statsDisc = new Map<string, { total: number; acertos: number }>();
      for (const r of respostas) {
        const q = qMap.get(r.questao_id);
        const nomeDisc = q
          ? discMap.get(q.disciplina_id) ?? "Geral"
          : "Geral";
        const atual = statsDisc.get(nomeDisc) ?? { total: 0, acertos: 0 };
        atual.total += 1;
        if (r.acertou) atual.acertos += 1;
        statsDisc.set(nomeDisc, atual);
      }

      porDisciplina = Array.from(statsDisc.entries())
        .map(([disciplina, s]) => ({
          disciplina,
          total: s.total,
          acertos: s.acertos,
          taxa: Math.round((s.acertos / s.total) * 100),
        }))
        .sort((a, b) => b.total - a.total);

      // Caderno de Erros: apenas questões cujo resultado mais recente ainda seja erro
      const questoesVistas = new Set<string>();
      for (const r of respostas) {
        if (questoesVistas.has(r.questao_id)) continue;
        questoesVistas.add(r.questao_id);
        if (r.acertou) continue;
        const q = qMap.get(r.questao_id);
        if (!q) continue;
        cadernoErros.push({
          questaoId: q.id,
          enunciado: q.enunciado,
          disciplina: discMap.get(q.disciplina_id) ?? "Geral",
          ano: q.ano,
          alternativaMarcada: r.alternativa_marcada,
          gabarito: q.gabarito,
          respondidoEm: r.respondido_em,
        });
        if (cadernoErros.length >= 20) break;
      }
    }

    const isPro = Boolean(
      perfil &&
        (perfil.is_admin ||
          (perfil.plano !== "free" &&
            (!perfil.plano_expira_em ||
              new Date(perfil.plano_expira_em) > new Date())))
    );

    return NextResponse.json({
      perfil: perfil ?? {
        id: user.id,
        nome: user.user_metadata?.full_name ?? null,
        email: user.email ?? null,
        plano: "free",
        is_admin: false,
      },
      isPro,
      resumo: {
        totalRespondidas,
        totalAcertos,
        totalErros,
        taxaAcerto,
      },
      porDisciplina,
      cadernoErros,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Erro ao carregar painel do aluno.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
