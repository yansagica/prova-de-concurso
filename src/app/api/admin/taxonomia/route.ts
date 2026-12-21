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
          .select("id, nome, slug, ordem, ativa")
          .order("ordem"),
        supabase
          .from("assuntos")
          .select("id, disciplina_id, parent_id, nome, slug, ordem, ativa")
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

function slugify(nome: string) {
  return nome
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export async function POST(request: Request) {
  const auth = await verificarAcessoAdmin();
  if (!auth.autorizado) return NextResponse.json({ error: auth.motivo }, { status: 403 });
  try {
    const body = await request.json();
    const tipo = String(body.tipo ?? "");
    const nome = String(body.nome ?? "").trim();
    if (!nome) return NextResponse.json({ error: "Informe o nome." }, { status: 400 });
    const supabase = createAdminClient();
    if (tipo === "disciplina") {
      const { data, error } = await supabase.from("disciplinas")
        .insert({ nome, slug: slugify(nome), ordem: Number(body.ordem ?? 50) })
        .select("id, nome, slug, ordem, ativa").single();
      if (error) throw error;
      return NextResponse.json({ item: data });
    }
    if (tipo === "assunto") {
      const disciplinaId = String(body.disciplinaId ?? "");
      if (!disciplinaId) return NextResponse.json({ error: "Selecione a disciplina." }, { status: 400 });
      const { data, error } = await supabase.from("assuntos")
        .insert({
          disciplina_id: disciplinaId,
          parent_id: body.parentId ? String(body.parentId) : null,
          nome,
          slug: slugify(nome),
          ordem: Number(body.ordem ?? 50),
        })
        .select("id, disciplina_id, parent_id, nome, slug, ordem, ativa").single();
      if (error) throw error;
      return NextResponse.json({ item: data });
    }
    return NextResponse.json({ error: "Tipo inválido." }, { status: 400 });
  } catch (err) {
    const message = err instanceof Error ? err.message : (err as { message?: string })?.message || "Erro ao cadastrar.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const auth = await verificarAcessoAdmin();
  if (!auth.autorizado) return NextResponse.json({ error: auth.motivo }, { status: 403 });
  try {
    const body = await request.json();
    const tipo = String(body.tipo ?? "");
    const id = String(body.id ?? "");
    if (!id) return NextResponse.json({ error: "Item não informado." }, { status: 400 });
    const patch: Record<string, unknown> = {};
    if (body.nome !== undefined) patch.nome = String(body.nome).trim();
    if (body.ordem !== undefined) patch.ordem = Number(body.ordem);
    if (body.ativa !== undefined) patch.ativa = Boolean(body.ativa);
    const supabase = createAdminClient();
    const table = tipo === "disciplina" ? "disciplinas" : tipo === "assunto" ? "assuntos" : null;
    if (!table) return NextResponse.json({ error: "Tipo inválido." }, { status: 400 });
    const { data, error } = await supabase.from(table).update(patch as never).eq("id", id).select().single();
    if (error) throw error;
    return NextResponse.json({ item: data });
  } catch (err) {
    const message = err instanceof Error ? err.message : (err as { message?: string })?.message || "Erro ao atualizar.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
