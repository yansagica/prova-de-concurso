import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    const supabase = await createClient();

    const [bancasRes, discRes, provasRes, questoesCountRes] =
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
          .from("provas")
          .select(
            "id, titulo, caderno, ano, nivel, banca_id, total_questoes_extraidas, created_at"
          )
          .eq("status_importacao", "publicada")
          .order("created_at", { ascending: false })
          .limit(12),
        supabase
          .from("questoes_publicas")
          .select("id", { count: "exact", head: true }),
      ]);

    if (bancasRes.error) throw bancasRes.error;
    if (discRes.error) throw discRes.error;
    if (provasRes.error) throw provasRes.error;

    const bancasMap = new Map(
      (bancasRes.data ?? []).map((b) => [b.id, b.sigla])
    );

    const provasPublicadas = (provasRes.data ?? []).map((p) => ({
      ...p,
      banca_sigla: bancasMap.get(p.banca_id) ?? "Banca",
    }));

    return NextResponse.json({
      bancas: bancasRes.data ?? [],
      disciplinas: discRes.data ?? [],
      provasPublicadas,
      totalQuestoesAtivas: questoesCountRes.count ?? 0,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Erro ao carregar catálogo.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
