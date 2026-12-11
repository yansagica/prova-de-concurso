import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { verificarAcessoAdmin } from "@/lib/admin-auth";
import type { Database } from "@/types/database";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await verificarAcessoAdmin();
  if (!auth.autorizado) {
    return NextResponse.json({ error: auth.motivo }, { status: 403 });
  }

  try {
    const { id } = await params;
    const body = (await request.json()) as Partial<
      Database["public"]["Tables"]["questoes"]["Update"]
    >;

    const payload: Database["public"]["Tables"]["questoes"]["Update"] = {};

    if (typeof body.enunciado === "string") payload.enunciado = body.enunciado;
    if (typeof body.gabarito === "string") payload.gabarito = body.gabarito;
    if (typeof body.disciplina_id === "string")
      payload.disciplina_id = body.disciplina_id;
    if (body.assunto_id !== undefined) payload.assunto_id = body.assunto_id;
    if (body.comentario_professor !== undefined)
      payload.comentario_professor = body.comentario_professor;
    if (typeof body.possui_imagem === "boolean")
      payload.possui_imagem = body.possui_imagem;
    if (typeof body.anulada === "boolean") payload.anulada = body.anulada;
    if (body.status !== undefined) payload.status = body.status;
    if (Array.isArray(body.alternativas))
      payload.alternativas = body.alternativas;

    if (auth.userId) {
      payload.revisado_por = auth.userId;
      payload.revisado_em = new Date().toISOString();
    }

    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("questoes")
      .update(payload)
      .eq("id", id)
      .select(
        "id, numero_na_prova, tipo, disciplina_id, assunto_id, enunciado, alternativas, gabarito, anulada, possui_imagem, comentario_professor, status"
      )
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ questao: data });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Erro ao atualizar questão.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
