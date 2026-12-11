import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { verificarAcessoAdmin } from "@/lib/admin-auth";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await verificarAcessoAdmin();
  if (!auth.autorizado) {
    return NextResponse.json({ error: auth.motivo }, { status: 403 });
  }

  try {
    const { id } = await params;
    const supabase = createAdminClient();

    const agora = new Date().toISOString();

    // Publica todas as questões em revisão desta prova que sejam puramente textuais e não anuladas
    const { data: publicadas, error: qErr } = await supabase
      .from("questoes")
      .update({
        status: "ativa",
        revisado_por: auth.userId,
        revisado_em: agora,
      })
      .eq("prova_id", id)
      .eq("status", "em_revisao")
      .eq("possui_imagem", false)
      .eq("anulada", false)
      .neq("gabarito", "?")
      .select("id");

    if (qErr) {
      return NextResponse.json({ error: qErr.message }, { status: 400 });
    }

    const { error: pErr } = await supabase
      .from("provas")
      .update({ status_importacao: "publicada" })
      .eq("id", id);

    if (pErr) {
      return NextResponse.json({ error: pErr.message }, { status: 400 });
    }

    return NextResponse.json({
      publicadasCount: publicadas?.length ?? 0,
      status: "publicada",
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Erro ao publicar prova.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
