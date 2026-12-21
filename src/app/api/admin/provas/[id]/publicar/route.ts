import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { verificarAcessoAdmin } from "@/lib/admin-auth";
import { direitosPublicaveis, isFonteProva } from "@/lib/direitos";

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

    const { data: prova, error: provaErr } = await supabase
      .from("provas")
      .select(
        "id, fonte_tipo, url_oficial_prova, url_oficial_gabarito, baixado_em, hash_pdf_prova, hash_pdf_gabarito"
      )
      .eq("id", id)
      .single();

    if (provaErr || !prova) {
      return NextResponse.json({ error: "Prova não encontrada." }, { status: 404 });
    }

    const provenienciaCompleta = Boolean(
      prova.fonte_tipo &&
        isFonteProva(prova.fonte_tipo) &&
        prova.url_oficial_prova &&
        prova.url_oficial_gabarito &&
        prova.baixado_em &&
        prova.hash_pdf_prova &&
        prova.hash_pdf_gabarito
    );

    if (!provenienciaCompleta) {
      return NextResponse.json(
        {
          error:
            "Prova sem proveniência oficial completa. Registre fonte, URLs oficiais e hashes dos PDFs antes de publicar.",
        },
        { status: 409 }
      );
    }

    const [questoesRes, textosRes] = await Promise.all([
      supabase
        .from("questoes")
        .select("id, texto_apoio_id")
        .eq("prova_id", id)
        .eq("status", "em_revisao")
        .eq("possui_imagem", false)
        .eq("anulada", false)
        .neq("gabarito", "?")
        .neq("classificacao_status", "pendente"),
      supabase
        .from("textos_apoio")
        .select("id, status_direitos, tratamento")
        .eq("prova_id", id),
    ]);

    if (questoesRes.error) {
      return NextResponse.json({ error: questoesRes.error.message }, { status: 400 });
    }
    if (textosRes.error) {
      return NextResponse.json({ error: textosRes.error.message }, { status: 400 });
    }

    const textosPublicaveis = new Set(
      (textosRes.data ?? [])
        .filter((texto) =>
          direitosPublicaveis(texto.status_direitos, texto.tratamento)
        )
        .map((texto) => texto.id)
    );

    const candidatas = questoesRes.data ?? [];
    const idsPublicaveis = candidatas
      .filter(
        (questao) =>
          !questao.texto_apoio_id || textosPublicaveis.has(questao.texto_apoio_id)
      )
      .map((questao) => questao.id);
    const retidasPorDireitos = candidatas.length - idsPublicaveis.length;

    let publicadasCount = 0;
    if (idsPublicaveis.length > 0) {
      const { data: publicadas, error: qErr } = await supabase
        .from("questoes")
        .update({
          status: "ativa",
          revisado_por: auth.userId,
          revisado_em: new Date().toISOString(),
        })
        .in("id", idsPublicaveis)
        .select("id");

      if (qErr) {
        return NextResponse.json({ error: qErr.message }, { status: 400 });
      }
      publicadasCount = publicadas?.length ?? 0;
    }

    const { error: pErr } = await supabase
      .from("provas")
      .update({ status_importacao: "publicada" })
      .eq("id", id);

    if (pErr) {
      return NextResponse.json({ error: pErr.message }, { status: 400 });
    }

    return NextResponse.json({
      publicadasCount,
      retidasPorDireitos,
      status: "publicada",
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Erro ao publicar prova.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
