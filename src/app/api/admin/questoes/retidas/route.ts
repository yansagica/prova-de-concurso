import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { verificarAcessoAdmin } from "@/lib/admin-auth";

export async function GET() {
  const auth = await verificarAcessoAdmin();
  if (!auth.autorizado) {
    return NextResponse.json({ error: auth.motivo }, { status: 403 });
  }

  try {
    const supabase = createAdminClient();

    const { data: questoes, error } = await supabase
      .from("questoes")
      .select(
        "id, prova_id, banca_id, disciplina_id, numero_na_prova, ano, tipo, enunciado, alternativas, gabarito, possui_imagem, status"
      )
      .eq("possui_imagem", true)
      .eq("status", "em_revisao")
      .order("ano", { ascending: false })
      .order("numero_na_prova", { ascending: true })
      .limit(50);

    if (error) throw error;

    return NextResponse.json({
      questoes: questoes ?? [],
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Erro ao listar questões retidas.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
