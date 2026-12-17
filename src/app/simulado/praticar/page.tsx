"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AlertCircle, ArrowLeft, Loader2 } from "lucide-react";
import { SimuladoPlayer } from "@/components/simulado/simulado-player";
import type { SimuladoCatalogo } from "@/data/mock-simulados";

function PraticarConteudo() {
  const searchParams = useSearchParams();
  const provaId = searchParams.get("prova") ?? undefined;
  const bancaSlug = searchParams.get("banca") ?? undefined;
  const disciplinaSlug = searchParams.get("disciplina") ?? undefined;
  const qtdParam = searchParams.get("qtd");
  const quantidade = qtdParam ? Number(qtdParam) : undefined;
  const modo = searchParams.get("modo") ?? undefined;

  const [simulado, setSimulado] = useState<SimuladoCatalogo | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    let ativo = true;
    async function carregar() {
      setCarregando(true);
      setErro(null);
      try {
        const res = await fetch("/api/portal/gerar-simulado", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            provaId,
            bancaSlug,
            disciplinaSlug,
            quantidade,
            modo,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Não foi possível montar o simulado.");
        }
        if (ativo) {
          setSimulado(data.simulado);
        }
      } catch (e) {
        if (ativo) {
          setErro(
            e instanceof Error ? e.message : "Erro ao carregar simulado."
          );
        }
      } finally {
        if (ativo) setCarregando(false);
      }
    }
    carregar();
    return () => {
      ativo = false;
    };
  }, [provaId, bancaSlug, disciplinaSlug, quantidade]);

  if (carregando) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-3xl flex-col items-center justify-center gap-3 px-4 text-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-800" />
        <p className="text-sm font-bold text-slate-700">
          Montando seu simulado com questões oficiais do banco...
        </p>
      </div>
    );
  }

  if (erro || !simulado) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-14">
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-center">
          <AlertCircle className="mx-auto h-8 w-8 text-amber-600" />
          <h1 className="mt-3 text-lg font-extrabold text-slate-900">
            Nenhuma questão encontrada para este filtro
          </h1>
          <p className="mt-1.5 text-xs text-slate-600">
            {erro || "Tente outro filtro ou publique uma prova em /admin/importar."}
          </p>
          <Link
            href="/"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-900 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-blue-800"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Voltar ao Portal
          </Link>
        </div>
      </div>
    );
  }

  return <SimuladoPlayer simulado={simulado} />;
}

export default function SimuladoPraticarPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex min-h-[60vh] max-w-3xl items-center justify-center px-4">
          <Loader2 className="h-8 w-8 animate-spin text-blue-800" />
        </div>
      }
    >
      <PraticarConteudo />
    </Suspense>
  );
}
