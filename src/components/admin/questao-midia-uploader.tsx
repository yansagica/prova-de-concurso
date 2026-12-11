"use client";

import { useRef, useState } from "react";
import { ClipboardPaste, ImagePlus, Loader2 } from "lucide-react";

interface QuestaoMidiaUploaderProps {
  questaoId: string;
  onSuccess: (publicUrl: string) => void;
  onError: (msg: string) => void;
}

export function QuestaoMidiaUploader({
  questaoId,
  onSuccess,
  onError,
}: QuestaoMidiaUploaderProps) {
  const [enviando, setEnviando] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  async function enviarArquivo(file: File) {
    setEnviando(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("tipo", "imagem");
      fd.append("aprovar", "true");

      const res = await fetch(`/api/admin/questoes/${questaoId}/midia`, {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Erro ao enviar imagem.");
      }
      onSuccess(data.midia.publicUrl);
    } catch (err) {
      onError(err instanceof Error ? err.message : "Erro ao enviar imagem.");
    } finally {
      setEnviando(false);
    }
  }

  function handlePaste(e: React.ClipboardEvent) {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (const item of Array.from(items)) {
      if (item.type.startsWith("image/")) {
        const file = item.getAsFile();
        if (file) {
          e.preventDefault();
          enviarArquivo(file);
          return;
        }
      }
    }
  }

  return (
    <div
      tabIndex={0}
      onPaste={handlePaste}
      className="mt-2 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-amber-300 bg-amber-50/70 px-3.5 py-2.5 text-xs outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-400/30"
    >
      <div className="flex items-center gap-2 text-amber-900">
        <ClipboardPaste className="h-4 w-4 shrink-0 text-amber-700" />
        <span>
          Clique aqui e pressione <strong>Ctrl+V</strong> para colar o print do
          gráfico/figura, ou envie o arquivo:
        </span>
      </div>

      <div className="flex items-center gap-2">
        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="sr-only"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) enviarArquivo(f);
            e.target.value = "";
          }}
        />
        <button
          type="button"
          disabled={enviando}
          onClick={() => inputRef.current?.click()}
          className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-3 py-1.5 text-[11px] font-bold text-white transition hover:bg-amber-700 disabled:opacity-50"
        >
          {enviando ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Enviando...
            </>
          ) : (
            <>
              <ImagePlus className="h-3.5 w-3.5" />
              Anexar Imagem e Publicar
            </>
          )}
        </button>
      </div>
    </div>
  );
}
