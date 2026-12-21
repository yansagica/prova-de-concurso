import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { verificarAcessoAdmin } from "@/lib/admin-auth";
import {
  isStatusDireitos,
  isTratamentoTextoApoio,
  urlHttpsValida,
} from "@/lib/direitos";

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
    const body = (await request.json()) as {
      status_direitos?: string;
      tratamento?: string;
      fonte?: string | null;
      fonte_url?: string | null;
    };

    const statusDireitos = String(body.status_direitos ?? "").trim();
    const tratamento = String(body.tratamento ?? "").trim();
    const fonte = body.fonte?.trim() || null;
    const fonteUrl = body.fonte_url?.trim() || null;

    if (!isStatusDireitos(statusDireitos) || !isTratamentoTextoApoio(tratamento)) {
      return NextResponse.json(
        { error: "Classificação de direitos inválida." },
        { status: 400 }
      );
    }

    if (fonteUrl && !urlHttpsValida(fonteUrl)) {
      return NextResponse.json(
        { error: "A URL da fonte deve ser HTTPS válida." },
        { status: 400 }
      );
    }

    const supabase = createAdminClient();
    const { data: textoApoio, error } = await supabase
      .from("textos_apoio")
      .update({
        status_direitos: statusDireitos,
        tratamento,
        fonte,
        fonte_url: fonteUrl,
      })
      .eq("id", id)
      .select("id, titulo, conteudo, fonte, status_direitos, fonte_url, tratamento")
      .single();

    if (error || !textoApoio) {
      return NextResponse.json(
        { error: error?.message ?? "Texto de apoio não encontrado." },
        { status: 400 }
      );
    }

    return NextResponse.json({ textoApoio });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Erro ao classificar texto de apoio.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
