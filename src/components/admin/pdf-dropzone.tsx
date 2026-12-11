"use client";

import { useRef, useState } from "react";
import {
  CheckCircle2,
  FileCheck2,
  FileText,
  UploadCloud,
  X,
} from "lucide-react";

interface PdfDropzoneProps {
  etapa: string;
  titulo: string;
  subtitulo: string;
  variante: "blue" | "emerald";
  arquivo: File | null;
  onChange: (file: File | null) => void;
}

function formatarTamanho(bytes: number): string {
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

export function PdfDropzone({
  etapa,
  titulo,
  subtitulo,
  variante,
  arquivo,
  onChange,
}: PdfDropzoneProps) {
  const [arrastando, setArrastando] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const isBlue = variante === "blue";

  function validarESelecionar(file: File | null | undefined) {
    if (!file) return;
    const isPdf =
      file.type === "application/pdf" ||
      file.name.toLowerCase().endsWith(".pdf");
    if (!isPdf) {
      return;
    }
    onChange(file);
  }

  function handleDragOver(e: React.DragEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (!arrastando) setArrastando(true);
  }

  function handleDragLeave(e: React.DragEvent) {
    e.preventDefault();
    e.stopPropagation();
    setArrastando(false);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    e.stopPropagation();
    setArrastando(false);
    const file = e.dataTransfer.files?.[0];
    validarESelecionar(file);
  }

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
      className={`group relative flex cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border-2 p-5 transition-all duration-200 ${
        arrastando
          ? isBlue
            ? "scale-[1.01] border-blue-600 bg-blue-50/80 ring-4 ring-blue-600/15"
            : "scale-[1.01] border-emerald-600 bg-emerald-50/80 ring-4 ring-emerald-600/15"
          : arquivo
            ? isBlue
              ? "border-blue-300 bg-gradient-to-br from-blue-50/70 via-white to-slate-50/60 shadow-xs"
              : "border-emerald-300 bg-gradient-to-br from-emerald-50/70 via-white to-slate-50/60 shadow-xs"
            : isBlue
              ? "border-dashed border-slate-300 bg-slate-50/60 hover:border-blue-500 hover:bg-blue-50/35"
              : "border-dashed border-slate-300 bg-slate-50/60 hover:border-emerald-500 hover:bg-emerald-50/35"
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf,.pdf"
        className="sr-only"
        onChange={(e) => {
          validarESelecionar(e.target.files?.[0]);
          e.target.value = "";
        }}
      />

      {/* Topo: Badge da etapa + Botão remover quando selecionado */}
      <div className="flex items-center justify-between gap-2">
        <span
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider ${
            arquivo
              ? isBlue
                ? "bg-blue-900 text-white"
                : "bg-emerald-700 text-white"
              : "bg-white text-slate-500 ring-1 ring-slate-200"
          }`}
        >
          {arquivo && <CheckCircle2 className="h-3 w-3" />}
          {etapa}
        </span>

        {arquivo ? (
          <button
            type="button"
            title="Remover arquivo selecionado"
            onClick={(e) => {
              e.stopPropagation();
              onChange(null);
            }}
            className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        ) : (
          <span className="rounded-md bg-white px-2 py-0.5 font-mono text-[10px] font-bold text-slate-400 ring-1 ring-slate-200/80">
            .PDF
          </span>
        )}
      </div>

      {/* Corpo central */}
      {!arquivo ? (
        <div className="my-4 flex flex-col items-center text-center">
          <div
            className={`flex h-12 w-12 items-center justify-center rounded-2xl border bg-white shadow-xs transition-transform duration-200 group-hover:-translate-y-0.5 ${
              isBlue
                ? "border-blue-100 text-blue-700 group-hover:border-blue-200"
                : "border-emerald-100 text-emerald-700 group-hover:border-emerald-200"
            }`}
          >
            {isBlue ? (
              <FileText className="h-6 w-6" />
            ) : (
              <UploadCloud className="h-6 w-6" />
            )}
          </div>
          <p className="mt-3 text-xs font-extrabold text-slate-800">{titulo}</p>
          <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
            {arrastando ? "Solte o arquivo PDF aqui..." : subtitulo}
          </p>
        </div>
      ) : (
        <div className="my-3.5 flex items-start gap-3">
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border bg-white shadow-2xs ${
              isBlue
                ? "border-blue-200 text-blue-700"
                : "border-emerald-200 text-emerald-700"
            }`}
          >
            <FileCheck2 className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-bold text-slate-500">{titulo}</p>
            <p
              title={arquivo.name}
              className="mt-0.5 line-clamp-2 break-all text-xs font-extrabold text-slate-900"
            >
              {arquivo.name}
            </p>
          </div>
        </div>
      )}

      {/* Rodapé do card */}
      <div className="flex items-center justify-between border-t border-slate-200/70 pt-2.5 text-[11px]">
        {arquivo ? (
          <>
            <span className="rounded-md bg-white px-2 py-0.5 font-mono text-[10px] font-bold text-slate-600 ring-1 ring-slate-200">
              {formatarTamanho(arquivo.size)}
            </span>
            <span
              className={`font-bold underline-offset-2 group-hover:underline ${
                isBlue ? "text-blue-700" : "text-emerald-700"
              }`}
            >
              Trocar arquivo
            </span>
          </>
        ) : (
          <span className="w-full text-center font-semibold text-slate-500 group-hover:text-slate-700">
            Arraste o PDF ou <span className={isBlue ? "text-blue-700 underline" : "text-emerald-700 underline"}>clique para enviar</span>
          </span>
        )}
      </div>
    </div>
  );
}
