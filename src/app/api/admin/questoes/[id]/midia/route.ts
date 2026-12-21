import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { verificarAcessoAdmin } from "@/lib/admin-auth";
import {
  direitosPublicaveis,
  isStatusDireitos,
  isTratamentoMidia,
  urlHttpsValida,
} from "@/lib/direitos";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await verificarAcessoAdmin();
  if (!auth.autorizado) {
    return NextResponse.json({ error: auth.motivo }, { status: 403 });
  }

  try {
    const { id: questaoId } = await params;
    const formData = await request.formData();

    const file = formData.get("file");
    const tipoRaw = String(formData.get("tipo") ?? "imagem");
    const legenda = String(formData.get("legenda") ?? "").trim() || null;
    const aprovarSolicitado = String(formData.get("aprovar") ?? "true") === "true";
    const statusDireitosRaw = String(
      formData.get("statusDireitos") ?? "pendente"
    ).trim();
    const tratamentoRaw = String(formData.get("tratamento") ?? "pendente").trim();
    const fonte = String(formData.get("fonte") ?? "").trim() || null;
    const fonteUrl = String(formData.get("fonteUrl") ?? "").trim() || null;

    if (!isStatusDireitos(statusDireitosRaw) || !isTratamentoMidia(tratamentoRaw)) {
      return NextResponse.json(
        { error: "Classificação de direitos da mídia inválida." },
        { status: 400 }
      );
    }

    if (fonteUrl && !urlHttpsValida(fonteUrl)) {
      return NextResponse.json(
        { error: "A URL da fonte da mídia deve ser HTTPS válida." },
        { status: 400 }
      );
    }

    const aprovar =
      aprovarSolicitado && direitosPublicaveis(statusDireitosRaw, tratamentoRaw);

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Envie um arquivo de imagem (PNG, JPG ou WebP)." },
        { status: 400 }
      );
    }

    const tipo =
      tipoRaw === "grafico" || tipoRaw === "tabela" || tipoRaw === "imagem"
        ? tipoRaw
        : "imagem";

    const ext = file.name.split(".").pop()?.toLowerCase() || "png";
    const storagePath = `${questaoId}/${Date.now()}.${ext}`;
    const bytes = Buffer.from(await file.arrayBuffer());

    const supabase = createAdminClient();

    const { error: upErr } = await supabase.storage
      .from("questoes-midias")
      .upload(storagePath, bytes, {
        contentType: file.type || "image/png",
        upsert: false,
      });

    if (upErr) {
      return NextResponse.json(
        { error: `Erro ao subir imagem: ${upErr.message}` },
        { status: 400 }
      );
    }

    const { data: midia, error: insErr } = await supabase
      .from("questao_midias")
      .insert({
        questao_id: questaoId,
        tipo,
        storage_path: storagePath,
        legenda,
        status_direitos: statusDireitosRaw,
        fonte,
        fonte_url: fonteUrl,
        tratamento: tratamentoRaw,
      })
      .select("*")
      .single();

    if (insErr) {
      return NextResponse.json({ error: insErr.message }, { status: 400 });
    }

    if (aprovar) {
      await supabase
        .from("questoes")
        .update({
          status: "ativa",
          ...(auth.userId
            ? {
                revisado_por: auth.userId,
                revisado_em: new Date().toISOString(),
              }
            : {}),
        })
        .eq("id", questaoId);
    }

    const { data: publicUrlData } = supabase.storage
      .from("questoes-midias")
      .getPublicUrl(storagePath);

    return NextResponse.json({
      midia: {
        ...midia,
        publicUrl: publicUrlData.publicUrl,
      },
      publicada: aprovar,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Erro ao salvar mídia.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await verificarAcessoAdmin();
  if (!auth.autorizado) {
    return NextResponse.json({ error: auth.motivo }, { status: 403 });
  }

  try {
    const { id: questaoId } = await params;
    const { searchParams } = new URL(request.url);
    const midiaId = searchParams.get("midiaId");

    if (!midiaId) {
      return NextResponse.json(
        { error: "midiaId é obrigatório." },
        { status: 400 }
      );
    }

    const supabase = createAdminClient();
    const { data: midia } = await supabase
      .from("questao_midias")
      .select("id, storage_path")
      .eq("id", midiaId)
      .eq("questao_id", questaoId)
      .single();

    if (!midia) {
      return NextResponse.json(
        { error: "Mídia não encontrada." },
        { status: 404 }
      );
    }

    await supabase.storage
      .from("questoes-midias")
      .remove([midia.storage_path]);

    await supabase.from("questao_midias").delete().eq("id", midiaId);

    return NextResponse.json({ ok: true });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Erro ao remover mídia.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
