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

    const [bancasRes, disciplinasRes, assuntosRes, provasRes] =
      await Promise.all([
        supabase
          .from("bancas")
          .select("id, nome, sigla, slug, estilo")
          .eq("ativa", true)
          .order("sigla"),
        supabase
          .from("disciplinas")
          .select("id, nome, slug, ordem")
          .eq("ativa", true)
          .order("ordem"),
        supabase
          .from("assuntos")
          .select("id, disciplina_id, nome, slug, ordem")
          .eq("ativa", true)
          .order("ordem"),
        supabase
          .from("provas")
          .select(
            "id, titulo, caderno, ano, status_importacao, total_questoes_extraidas, created_at, bancas(sigla)"
          )
          .order("created_at", { ascending: false })
          .limit(15),
      ]);

    if (bancasRes.error) throw bancasRes.error;
    if (disciplinasRes.error) throw disciplinasRes.error;
    if (assuntosRes.error) throw assuntosRes.error;
    if (provasRes.error) throw provasRes.error;

    return NextResponse.json({
      bancas: bancasRes.data ?? [],
      disciplinas: disciplinasRes.data ?? [],
      assuntos: assuntosRes.data ?? [],
      provas: provasRes.data ?? [],
    });
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : (err as { message?: string })?.message || "Erro ao carregar taxonomia.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
