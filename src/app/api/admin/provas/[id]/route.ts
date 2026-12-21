import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { verificarAcessoAdmin } from "@/lib/admin-auth";

export async function GET(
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

    const [provaRes, questoesRes, textosRes] = await Promise.all([
      supabase
        .from("provas")
        .select("*")
        .eq("id", id)
        .single(),
      supabase
        .from("questoes")
        .select(
          "id, numero_na_prova, tipo, disciplina_id, assunto_id, texto_apoio_id, enunciado, alternativas, gabarito, anulada, possui_imagem, comentario_professor, erros_alternativas, dificuldade, status"
        )
        .eq("prova_id", id)
        .order("numero_na_prova", { ascending: true }),
      supabase
        .from("textos_apoio")
        .select("id, titulo, conteudo, fonte, status_direitos, fonte_url, tratamento")
        .eq("prova_id", id),
    ]);

    if (provaRes.error || !provaRes.data) {
      return NextResponse.json(
        { error: "Prova não encontrada." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      prova: provaRes.data,
      questoes: questoesRes.data ?? [],
      textosApoio: textosRes.data ?? [],
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Erro ao carregar prova.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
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

    // 1. Buscar caminhos dos PDFs e concurso_id antes de remover
    const { data: prova, error: fetchErr } = await supabase
      .from("provas")
      .select("id, concurso_id, pdf_prova_path, pdf_gabarito_path")
      .eq("id", id)
      .single();

    if (fetchErr || !prova) {
      return NextResponse.json(
        { error: "Prova não encontrada." },
        { status: 404 }
      );
    }

    // 2. Remover questões vinculadas (prova_id tem ON DELETE SET NULL)
    const { error: delQErr } = await supabase
      .from("questoes")
      .delete()
      .eq("prova_id", id);
    if (delQErr) throw delQErr;

    // 3. Remover textos de apoio vinculados
    await supabase.from("textos_apoio").delete().eq("prova_id", id);

    // 4. Remover os PDFs do Storage (se existirem)
    const pathsToRemove = [
      prova.pdf_prova_path,
      prova.pdf_gabarito_path,
    ].filter((p): p is string => Boolean(p));

    if (pathsToRemove.length > 0) {
      await supabase.storage.from("provas-pdfs").remove(pathsToRemove);
    }

    // 5. Remover a prova
    const { error: delProvaErr } = await supabase
      .from("provas")
      .delete()
      .eq("id", id);
    if (delProvaErr) throw delProvaErr;

    // 6. Se o concurso ficou sem nenhuma prova, remove também
    if (prova.concurso_id) {
      const { count } = await supabase
        .from("provas")
        .select("id", { count: "exact", head: true })
        .eq("concurso_id", prova.concurso_id);

      if (count === 0) {
        await supabase.from("concursos").delete().eq("id", prova.concurso_id);
      }
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Erro ao remover prova.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
