"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  Crown,
  Loader2,
  Lock,
  Printer,
  Sparkles,
} from "lucide-react";
import { CustomSelect } from "@/components/admin/custom-select";

interface BancaItem {
  id: string;
  sigla: string;
  nome: string;
}

interface DisciplinaItem {
  id: string;
  nome: string;
}

interface QuestaoGerada {
  numero: number;
  tipo: "multipla_escolha" | "certo_errado";
  enunciado: string;
  alternativas: Array<{ letra: string; texto: string }>;
  gabarito: string;
  comentario_professor: string;
}

export default function GeradorIaPage() {
  const [bancas, setBancas] = useState<BancaItem[]>([]);
  const [disciplinas, setDisciplinas] = useState<DisciplinaItem[]>([]);
  const [bancaId, setBancaId] = useState("");
  const [disciplinaId, setDisciplinaId] = useState("");
  const [quantidade, setQuantidade] = useState("10");
  const [nivel, setNivel] = useState<"fundamental" | "medio" | "superior">("superior");

  const [isPro, setIsPro] = useState<boolean | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [gerando, setGerando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const [resultado, setResultado] = useState<{
    titulo: string;
    banca: string;
    disciplina: string;
    questoes: QuestaoGerada[];
    cotaRestante: number;
  } | null>(null);

  useEffect(() => {
    Promise.all([
      fetch("/api/portal/catalogo").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/portal/perfil").then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([cat, perf]) => {
        if (cat) {
          setBancas(cat.bancas ?? []);
          setDisciplinas(cat.disciplinas ?? []);
          if (cat.bancas?.length) setBancaId(cat.bancas[0].id);
          if (cat.disciplinas?.length) setDisciplinaId(cat.disciplinas[0].id);
        }
        const p = perf?.perfil;
        setIsPro(
          Boolean(p && (p.is_admin || (p.plano && p.plano !== "free")))
        );
      })
      .finally(() => setCarregando(false));
  }, []);

  const bancaOptions = useMemo(
    () =>
      bancas.map((b) => ({
        value: b.id,
        label: b.sigla,
        sublabel: b.nome,
      })),
    [bancas]
  );

  const disciplinaOptions = useMemo(
    () =>
      disciplinas.map((d) => ({
        value: d.id,
        label: d.nome,
      })),
    [disciplinas]
  );

  async function handleGerar(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);
    setGerando(true);
    try {
      const res = await fetch("/api/portal/gerar-ineditas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bancaId,
          disciplinaId,
          quantidade: Number(quantidade),
          nivel,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Não foi possível gerar o simulado.");
      }
      setResultado(data);
    } catch (err) {
      setErro(err instanceof Error ? err.message : "Erro ao gerar questões.");
    } finally {
      setGerando(false);
    }
  }

  if (carregando) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-5xl items-center justify-center px-4">
        <Loader2 className="h-7 w-7 animate-spin text-blue-800" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
      {/* Cabeçalho (oculto na impressão) */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs print:hidden sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-amber-700">
            <Crown className="h-3.5 w-3.5 text-amber-500" />
            Recurso Exclusivo PRO • Questões Inéditas IA
          </span>
          <h1 className="mt-1 text-2xl font-extrabold text-slate-900">
            Gerador de Simulados Inéditos
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Gere baterias inéditas no estilo da sua banca, com gabarito comentado no final pronto para imprimir ou salvar em PDF.
          </p>
        </div>
      </div>

      {!isPro ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-8 text-center print:hidden">
          <Lock className="mx-auto h-8 w-8 text-amber-700" />
          <h2 className="mt-3 text-lg font-extrabold text-slate-900">
            Disponível para assinantes PRO
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-xs text-slate-600">
            Assinantes PRO podem gerar até 2 baterias inéditas por dia (até 40 questões/dia) no estilo da FGV, Cebraspe, Cesgranrio e outras bancas, com impressão e gabarito comentado.
          </p>
          <div className="mt-5 flex justify-center gap-3">
            <Link
              href="/planos"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-900 px-5 py-2.5 text-xs font-bold text-white hover:bg-blue-800"
            >
              <Crown className="h-4 w-4 text-amber-300" />
              Conhecer Planos PRO
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              Já sou PRO (Entrar)
            </Link>
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleGerar}
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs print:hidden"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">
                Estilo da Banca
              </label>
              <CustomSelect
                value={bancaId}
                onChange={setBancaId}
                options={bancaOptions}
                searchable
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">
                Disciplina
              </label>
              <CustomSelect
                value={disciplinaId}
                onChange={setDisciplinaId}
                options={disciplinaOptions}
                searchable
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">
                Quantidade
              </label>
              <CustomSelect
                value={quantidade}
                onChange={setQuantidade}
                options={[
                  { value: "5", label: "5 questões" },
                  { value: "10", label: "10 questões" },
                  { value: "15", label: "15 questões" },
                  { value: "20", label: "20 questões (máx.)" },
                ]}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">
                Nível
              </label>
              <CustomSelect
                value={nivel}
                onChange={(v) =>
                  setNivel(v as "fundamental" | "medio" | "superior")
                }
                options={[
                  { value: "fundamental", label: "Fundamental" },
                  { value: "medio", label: "Médio" },
                  { value: "superior", label: "Superior" },
                ]}
              />
            </div>
          </div>

          {erro && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              <span>{erro}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <span className="text-[11px] text-slate-500">
              Limite PRO: até <strong>2 gerações inéditas por dia</strong> (máx. 20 questões por lote).
            </span>
            <button
              type="submit"
              disabled={gerando}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-900 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-blue-800 disabled:opacity-60"
            >
              {gerando ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-amber-300" />
                  Gerando questões inéditas...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 text-amber-300" />
                  Gerar Simulado Inédito
                </>
              )}
            </button>
          </div>
        </form>
      )}

      {/* Caderno Gerado + Impressão */}
      {resultado && (
        <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs print:border-0 print:p-0 print:shadow-none">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
            <div>
              <span className="inline-flex items-center gap-1 font-mono text-[10px] font-bold uppercase text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Questões Inéditas Estilo {resultado.banca} • Cota restante hoje: {resultado.cotaRestante}
              </span>
              <h2 className="mt-1 text-xl font-extrabold text-slate-900">
                {resultado.titulo}
              </h2>
            </div>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-700 print:hidden"
            >
              <Printer className="h-4 w-4" />
              Imprimir / Salvar PDF (c/ Gabarito)
            </button>
          </div>

          {/* Lista de Questões */}
          <div className="space-y-6">
            {resultado.questoes.map((q) => (
              <div
                key={q.numero}
                className="break-inside-avoid space-y-2.5 border-b border-slate-100 pb-5 last:border-b-0"
              >
                <p className="text-sm font-semibold leading-relaxed text-slate-900">
                  <span className="mr-2 inline-block rounded bg-blue-900 px-2 py-0.5 font-mono text-xs font-bold text-white">
                    {String(q.numero).padStart(2, "0")}
                  </span>
                  {q.enunciado}
                </p>

                <div className="space-y-1.5 pl-1">
                  {q.alternativas.map((alt) => (
                    <div
                      key={alt.letra}
                      className="text-xs leading-relaxed text-slate-700"
                    >
                      <span className="font-mono font-bold text-slate-900">
                        ({alt.letra})
                      </span>{" "}
                      {alt.texto}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Gabarito + Comentários no Final (quebra de página na impressão) */}
          <div className="break-before-page space-y-4 border-t-2 border-slate-300 pt-6">
            <h3 className="text-base font-extrabold uppercase tracking-wide text-slate-900">
              Gabarito Oficial e Comentários — {resultado.titulo}
            </h3>

            <div className="grid grid-cols-5 gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 sm:grid-cols-10">
              {resultado.questoes.map((q) => (
                <div
                  key={q.numero}
                  className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-center font-mono text-xs"
                >
                  <span className="text-slate-500">
                    {String(q.numero).padStart(2, "0")}:
                  </span>{" "}
                  <strong className="text-emerald-700">{q.gabarito}</strong>
                </div>
              ))}
            </div>

            <div className="space-y-2.5">
              {resultado.questoes.map((q) => (
                <div
                  key={q.numero}
                  className="break-inside-avoid rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs text-slate-700"
                >
                  <strong className="font-mono text-blue-900">
                    Q{String(q.numero).padStart(2, "0")} ({q.gabarito}):
                  </strong>{" "}
                  {q.comentario_professor}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
