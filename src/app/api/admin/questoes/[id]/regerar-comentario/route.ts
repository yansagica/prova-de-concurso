import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { verificarAcessoAdmin } from "@/lib/admin-auth";
import { gerarComentarioCirurgicoComGemini } from "@/lib/importador/gemini-extractor";

export const maxDuration = 60;

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await verificarAcessoAdmin();
  if (!auth.autorizado) {
    return NextResponse.json({ error: auth.motivo }, { status: 403 });
  }

  try {
    const { id } = await params;
    let bodyGabarito: string | undefined;
    try {
      const body = (await request.json()) as { gabarito?: string };
      if (typeof body?.gabarito === "string" && body.gabarito.trim()) {
        bodyGabarito = body.gabarito.trim().toUpperCase();
      }
    } catch {
      // Body opcional
    }

    const supabase = createAdminClient();

    const { data: questao, error: qErr } = await supabase
      .from("questoes")
      .select(
        "id, numero_na_prova, tipo, banca_id, disciplina_id, assunto_id, texto_apoio_id, enunciado, alternativas, gabarito, anulada, possui_imagem, comentario_professor, status"
      )
      .eq("id", id)
      .single();

    if (qErr || !questao) {
      return NextResponse.json(
        { error: "Questão não encontrada." },
        { status: 404 }
      );
    }

    const [bancaRes, discRes, textoRes] = await Promise.all([
      supabase
        .from("bancas")
        .select("sigla")
        .eq("id", questao.banca_id)
        .maybeSingle(),
      supabase
        .from("disciplinas")
        .select("nome")
        .eq("id", questao.disciplina_id)
        .maybeSingle(),
      questao.texto_apoio_id
        ? supabase
            .from("textos_apoio")
            .select("conteudo")
            .eq("id", questao.texto_apoio_id)
            .maybeSingle()
        : Promise.resolve({ data: null }),
    ]);

    const gabaritoAlvo = bodyGabarito ?? questao.gabarito;

    const cirurgico = await gerarComentarioCirurgicoComGemini({
      bancaSigla: bancaRes.data?.sigla,
      disciplinaNome: discRes.data?.nome,
      textoApoio: textoRes.data?.conteudo ?? null,
      enunciado: questao.enunciado,
      tipo: questao.tipo,
      alternativas: questao.alternativas,
      gabarito: gabaritoAlvo,
      anulada: questao.anulada,
    });

    const { data: atualizada, error: upErr } = await supabase
      .from("questoes")
      .update({
        gabarito: gabaritoAlvo,
        comentario_professor: cirurgico.comentario_professor,
        erros_alternativas: cirurgico.erros_alternativas,
        ...(auth.userId
          ? {
              revisado_por: auth.userId,
              revisado_em: new Date().toISOString(),
            }
          : {}),
      })
      .eq("id", id)
      .select(
        "id, numero_na_prova, tipo, disciplina_id, assunto_id, texto_apoio_id, enunciado, alternativas, gabarito, anulada, possui_imagem, comentario_professor, status"
      )
      .single();

    if (upErr || !atualizada) {
      return NextResponse.json(
        { error: upErr?.message ?? "Erro ao atualizar questão." },
        { status: 400 }
      );
    }

    return NextResponse.json({
      questao: atualizada,
      modeloUtilizado: cirurgico.modeloUtilizado,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Erro ao regerar comentário.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
