import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      // Visitante anônimo: não grava no banco, apenas retorna ok
      return NextResponse.json({ saved: false, motivo: "anonimo" });
    }

    const body = (await request.json()) as {
      questaoId: string;
      alternativaMarcada: string;
      acertou: boolean;
      tempoSegundos?: number;
    };

    if (!body.questaoId || !body.alternativaMarcada) {
      return NextResponse.json(
        { error: "questaoId e alternativaMarcada são obrigatórios." },
        { status: 400 }
      );
    }

    // Só grava se questaoId for um UUID válido (questões reais do Supabase)
    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(body.questaoId)) {
      return NextResponse.json({ saved: false, motivo: "mock" });
    }

    const { error } = await supabase.from("respostas_usuarios").insert({
      user_id: user.id,
      questao_id: body.questaoId,
      alternativa_marcada: body.alternativaMarcada,
      acertou: Boolean(body.acertou),
      tempo_segundos: body.tempoSegundos ?? null,
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ saved: true });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Erro ao registrar resposta.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
