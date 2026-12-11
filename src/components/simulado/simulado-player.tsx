"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Clock,
  ChevronLeft,
  ChevronRight,
  Flag,
  CheckCircle2,
  XCircle,
  Lock,
  Crown,
  RotateCcw,
  FileText,
  Scissors,
  Eye,
  AlertTriangle,
  Sparkles,
  ArrowLeft,
} from "lucide-react";
import type { SimuladoCatalogo } from "@/data/mock-simulados";
import { AdSlotPreview } from "@/components/ads/ad-slot-preview";
import { LottieIcon } from "@/components/ui/lottie-icon";
import { LOTTIE_CHECK_APROVACAO } from "@/data/lottie-animations";
import { TextoComTabelas } from "@/components/ui/texto-com-tabelas";

interface SimuladoPlayerProps {
  simulado: SimuladoCatalogo;
}

function formatTime(totalSeconds: number) {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function SimuladoPlayer({ simulado }: SimuladoPlayerProps) {
  // Toggle exclusivo do protótipo para o Yan comparar Free vs PRO na hora
  const [modoPreview, setModoPreview] = useState<"free" | "pro">("free");

  const [indiceAtual, setIndiceAtual] = useState(0);
  const [respostas, setRespostas] = useState<Record<string, string>>({});
  const [riscadas, setRiscadas] = useState<Record<string, string[]>>({});
  const [marcadasRevisao, setMarcadasRevisao] = useState<Record<string, boolean>>({});
  const [mostrarTextoApoio, setMostrarTextoApoio] = useState(true);
  const [segundosDecoridos, setSegundosDecoridos] = useState(0);
  const [finalizado, setFinalizado] = useState(false);

  const questoes = simulado.questoes;
  const questaoAtual = questoes[indiceAtual];
  const totalRespondidas = Object.keys(respostas).length;

  useEffect(() => {
    fetch("/api/portal/perfil")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        const p = data?.perfil;
        if (p && (p.is_admin || (p.plano && p.plano !== "free"))) {
          setModoPreview("pro");
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (finalizado) return;
    const timer = setInterval(() => {
      setSegundosDecoridos((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [finalizado]);

  // Efeito comemorativo de confetes/fogos ao concluir o simulado
  useEffect(() => {
    if (!finalizado) return;

    let cancelled = false;
    const timeouts: ReturnType<typeof setTimeout>[] = [];

    async function dispararFogos() {
      const confetti = (await import("canvas-confetti")).default;
      if (cancelled) return;

      const colors = ["#1E3A8A", "#2563EB", "#059669", "#10B981", "#F59E0B"];

      // Disparo lateral esquerdo + direito
      confetti({
        particleCount: 55,
        angle: 60,
        spread: 58,
        origin: { x: 0.12, y: 0.65 },
        colors,
        disableForReducedMotion: true,
      });
      confetti({
        particleCount: 55,
        angle: 120,
        spread: 58,
        origin: { x: 0.88, y: 0.65 },
        colors,
        disableForReducedMotion: true,
      });

      // Segundo estouro suave no topo central (estilo fogos)
      timeouts.push(
        setTimeout(() => {
          if (cancelled) return;
          confetti({
            particleCount: 70,
            spread: 85,
            startVelocity: 32,
            origin: { x: 0.5, y: 0.35 },
            colors,
            disableForReducedMotion: true,
          });
        }, 260)
      );
    }

    dispararFogos();

    return () => {
      cancelled = true;
      timeouts.forEach(clearTimeout);
    };
  }, [finalizado]);

  const selecionarAlternativa = (letra: string) => {
    if (finalizado) return;
    setRespostas((prev) => ({ ...prev, [questaoAtual.id]: letra }));

    // Registra resposta no Supabase caso seja uma questão real e usuário esteja logado
    fetch("/api/portal/respostas", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        questaoId: questaoAtual.id,
        alternativaMarcada: letra,
        acertou: letra === questaoAtual.gabarito,
      }),
    }).catch(() => {});
  };

  const toggleRiscar = (e: React.MouseEvent, letra: string) => {
    e.stopPropagation();
    setRiscadas((prev) => {
      const atuais = prev[questaoAtual.id] || [];
      const jaRiscada = atuais.includes(letra);
      return {
        ...prev,
        [questaoAtual.id]: jaRiscada
          ? atuais.filter((l) => l !== letra)
          : [...atuais, letra],
      };
    });
  };

  const toggleRevisao = () => {
    setMarcadasRevisao((prev) => ({
      ...prev,
      [questaoAtual.id]: !prev[questaoAtual.id],
    }));
  };

  const estatisticas = useMemo(() => {
    let acertos = 0;
    let erros = 0;
    let emBranco = 0;

    questoes.forEach((q) => {
      const resp = respostas[q.id];
      if (!resp) {
        emBranco += 1;
      } else if (resp === q.gabarito) {
        acertos += 1;
      } else {
        erros += 1;
      }
    });

    const percentual = Math.round((acertos / questoes.length) * 100);
    return { acertos, erros, emBranco, percentual };
  }, [questoes, respostas]);

  const reiniciarSimulado = () => {
    setIndiceAtual(0);
    setRespostas({});
    setRiscadas({});
    setMarcadasRevisao({});
    setSegundosDecoridos(0);
    setFinalizado(false);
  };

  const letraMarcada = respostas[questaoAtual.id];
  const letrasRiscadas = riscadas[questaoAtual.id] || [];

  return (
    <div className="mx-auto max-w-6xl space-y-5 px-4 py-6 sm:px-6">
      {/* ─── BARRA DE PROTÓTIPO: SIMULAR VISÃO FREE vs PRO ─── */}
      <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-blue-200 bg-blue-50/80 px-4 py-3 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2 text-xs text-blue-950">
          <Eye className="h-4 w-4 shrink-0 text-blue-700" />
          <span>
            <strong>Modo de Visualização (Protótipo):</strong> alterne para enxergar a
            diferença exata entre usuário Grátis e Assinante PRO.
          </span>
        </div>
        <div className="inline-flex rounded-xl border border-blue-200 bg-white p-1">
          <button
            type="button"
            onClick={() => setModoPreview("free")}
            className={`rounded-lg px-3 py-1 text-xs font-bold transition ${
              modoPreview === "free"
                ? "bg-slate-900 text-white"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Visão Free (c/ Ads)
          </button>
          <button
            type="button"
            onClick={() => setModoPreview("pro")}
            className={`inline-flex items-center gap-1 rounded-lg px-3 py-1 text-xs font-bold transition ${
              modoPreview === "pro"
                ? "bg-amber-500 text-white"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Crown className="h-3 w-3" />
            Visão PRO
          </button>
        </div>
      </div>

      {/* ─── CABEÇALHO DO MODO PROVA ─── */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="space-y-1">
            <Link
              href="/"
              className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-blue-700"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Voltar aos simulados
            </Link>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded bg-blue-900 px-2 py-0.5 font-mono text-[11px] font-bold uppercase text-white">
                {simulado.banca}
              </span>
              <h1 className="text-base font-extrabold text-slate-900 sm:text-lg">
                {simulado.titulo}
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Cronômetro */}
            <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 font-mono text-sm font-bold text-slate-800">
              <Clock className="h-4 w-4 text-blue-700" />
              {formatTime(segundosDecoridos)}
            </div>

            {!finalizado && (
              <button
                type="button"
                onClick={() => setFinalizado(true)}
                className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold uppercase tracking-wide text-white shadow-xs transition hover:bg-emerald-700"
              >
                Finalizar Prova ({totalRespondidas}/{questoes.length})
              </button>
            )}
          </div>
        </div>

        {/* Barra de Progresso */}
        {!finalizado && (
          <div className="mt-4 space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500">
              <span>
                Questão {indiceAtual + 1} de {questoes.length} (amostra interativa)
              </span>
              <span>{Math.round((totalRespondidas / questoes.length) * 100)}% respondido</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-blue-700 transition-all duration-300"
                style={{ width: `${((indiceAtual + 1) / questoes.length) * 100}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* ─── TELA DE RESULTADO PÓS-SIMULADO ─── */}
      {finalizado ? (
        <div className="animate-fade-up-fast space-y-6">
          {/* Placar Geral */}
          <div className="grid grid-cols-1 gap-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs lg:grid-cols-12">
            <div className="space-y-2 lg:col-span-5">
              <div className="flex items-center gap-2.5">
                <LottieIcon
                  animationData={LOTTIE_CHECK_APROVACAO}
                  loop={false}
                  className="h-9 w-9 shrink-0"
                />
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-blue-700">
                  Desempenho Final
                </span>
              </div>
              <div className="flex items-baseline gap-3">
                <span className="text-5xl font-black text-slate-900">
                  {estatisticas.percentual}%
                </span>
                <span className="text-sm font-semibold text-slate-500">
                  ({estatisticas.acertos} de {questoes.length} acertos)
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Tempo total de prova:{" "}
                <strong className="text-slate-800">{formatTime(segundosDecoridos)}</strong>
              </p>

              <div className="flex flex-wrap gap-2 pt-3">
                <button
                  type="button"
                  onClick={reiniciarSimulado}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Refazer Simulado
                </button>
                {modoPreview === "pro" ? (
                  <button
                    type="button"
                    onClick={reiniciarSimulado}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-white hover:bg-amber-600"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Refazer Só Meus Erros ({estatisticas.erros})
                  </button>
                ) : (
                  <Link
                    href="/planos"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-blue-900 px-4 py-2 text-xs font-bold text-white hover:bg-blue-800"
                  >
                    <Lock className="h-3.5 w-3.5 text-amber-300" />
                    Refazer Só Meus Erros (PRO)
                  </Link>
                )}
              </div>
            </div>

            {/* Cards Acertos / Erros / Branco */}
            <div className="grid grid-cols-3 gap-3 lg:col-span-7">
              <div className="flex flex-col justify-center rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-center">
                <CheckCircle2 className="mx-auto h-6 w-6 text-emerald-600" />
                <span className="mt-2 text-2xl font-black text-emerald-900">
                  {estatisticas.acertos}
                </span>
                <span className="text-xs font-semibold text-emerald-700">Acertos</span>
              </div>
              <div className="flex flex-col justify-center rounded-2xl border border-rose-200 bg-rose-50/70 p-4 text-center">
                <XCircle className="mx-auto h-6 w-6 text-rose-600" />
                <span className="mt-2 text-2xl font-black text-rose-900">
                  {estatisticas.erros}
                </span>
                <span className="text-xs font-semibold text-rose-700">Erros</span>
              </div>
              <div className="flex flex-col justify-center rounded-2xl border border-slate-200 bg-slate-50 p-4 text-center">
                <AlertTriangle className="mx-auto h-6 w-6 text-slate-400" />
                <span className="mt-2 text-2xl font-black text-slate-800">
                  {estatisticas.emBranco}
                </span>
                <span className="text-xs font-semibold text-slate-500">Em branco</span>
              </div>
            </div>
          </div>

          {/* Banner AdSense pós-resultado no modo Free */}
          {modoPreview === "free" && (
            <AdSlotPreview
              format="horizontal"
              label="Banner pós-prova (momento de atenção alta do aluno)"
            />
          )}

          {/* Revisão Questão a Questão + Paywall do Comentário */}
          <div className="space-y-4">
            <h2 className="text-lg font-extrabold text-slate-900">
              Gabarito Oficial & Correção
            </h2>

            {questoes.map((q, idx) => {
              const marcada = respostas[q.id];
              const acertou = marcada === q.gabarito;
              return (
                <div
                  key={q.id}
                  className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-slate-400">
                        #{idx + 1}
                      </span>
                      <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                        {q.assunto}
                      </span>
                    </div>

                    {acertou ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-0.5 text-xs font-bold text-emerald-800">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Acertou ({q.gabarito})
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-3 py-0.5 text-xs font-bold text-rose-800">
                        <XCircle className="h-3.5 w-3.5" />{" "}
                        {marcada ? `Marcou ${marcada}` : "Não respondida"} • Gabarito:{" "}
                        {q.gabarito}
                      </span>
                    )}
                  </div>

                  <p className="text-sm font-semibold leading-relaxed text-slate-900">
                    {q.enunciado}
                  </p>

                  {/* Bloco do Comentário (Aberto no PRO / Cadeado no Free) */}
                  {modoPreview === "pro" ? (
                    <div className="space-y-2 rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
                      <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-900">
                        Comentário da Questão (PRO Liberado)
                      </p>
                      <p className="text-xs leading-relaxed text-slate-700">
                        {q.comentarioProfessor}
                      </p>
                      <div className="space-y-1 border-t border-emerald-200/70 pt-2">
                        {Object.entries(q.errosAlternativas).map(([letra, motivo]) => (
                          <p key={letra} className="text-[11px] text-slate-600">
                            <strong className="font-mono text-rose-700">({letra})</strong>{" "}
                            {motivo}
                          </p>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-50 p-4">
                      <p className="select-none text-xs leading-relaxed text-slate-400 blur-[4px]">
                        {q.comentarioProfessor}
                      </p>
                      <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/75 px-4 text-center">
                        <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-900">
                          <Lock className="h-4 w-4 text-amber-600" />
                          Explicação do Professor + Por que as outras estão erradas
                        </div>
                        <Link
                          href="/planos"
                          className="mt-2 rounded-lg bg-blue-900 px-3.5 py-1.5 text-[11px] font-bold text-white hover:bg-blue-800"
                        >
                          Desbloquear por R$ 119,90/ano (ou R$ 19,90/mês)
                        </Link>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* ─── MODO PROVA ATIVO (QUESTÃO + BARRA LATERAL) ─── */
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Coluna da Questão */}
          <div className="space-y-5 lg:col-span-8">
            <div
              key={questaoAtual.id}
              className="animate-fade-up-fast rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-7"
            >
              {/* Metadados da Questão */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded-md bg-slate-900 px-2.5 py-1 font-mono font-bold text-white">
                    Q{indiceAtual + 1}
                  </span>
                  <span className="font-semibold text-blue-800">
                    {questaoAtual.disciplina}
                  </span>
                  <span className="text-slate-300">•</span>
                  <span className="text-slate-500">{questaoAtual.assunto}</span>
                  <span className="text-slate-300">•</span>
                  <span className="font-mono text-slate-500">
                    {questaoAtual.banca} ({questaoAtual.ano})
                  </span>
                </div>

                <button
                  type="button"
                  onClick={toggleRevisao}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-bold transition ${
                    marcadasRevisao[questaoAtual.id]
                      ? "border-amber-300 bg-amber-50 text-amber-800"
                      : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50"
                  }`}
                >
                  <Flag className="h-3.5 w-3.5" />
                  {marcadasRevisao[questaoAtual.id] ? "Revisar depois" : "Marcar revisão"}
                </button>
              </div>

              {/* Texto de Apoio (se houver) */}
              {questaoAtual.textoApoio && (
                <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50">
                  <button
                    type="button"
                    onClick={() => setMostrarTextoApoio((p) => !p)}
                    className="flex w-full items-center justify-between px-4 py-2.5 text-xs font-bold text-slate-700"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <FileText className="h-3.5 w-3.5 text-blue-700" />
                      Texto Base da Questão
                    </span>
                    <span className="text-blue-700">
                      {mostrarTextoApoio ? "Ocultar" : "Expandir"}
                    </span>
                  </button>
                  {mostrarTextoApoio && (
                    <TextoComTabelas
                      texto={questaoAtual.textoApoio}
                      className="space-y-2 border-t border-slate-200 px-4 py-3 text-sm leading-relaxed text-slate-700"
                    />
                  )}
                </div>
              )}

              {/* Mídias / Gráficos / Tabelas da Questão */}
              {questaoAtual.midias && questaoAtual.midias.length > 0 && (
                <div className="mt-5 space-y-3">
                  {questaoAtual.midias.map((midia) => (
                    <figure
                      key={midia.id}
                      className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50 p-2"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={midia.url}
                        alt={midia.legenda ?? "Imagem da questão"}
                        className="mx-auto max-h-96 w-auto rounded-lg object-contain"
                      />
                      {midia.legenda && (
                        <figcaption className="mt-1.5 text-center text-[11px] text-slate-500">
                          {midia.legenda}
                        </figcaption>
                      )}
                    </figure>
                  ))}
                </div>
              )}

              {/* Enunciado */}
              <TextoComTabelas
                texto={questaoAtual.enunciado}
                className="mt-5 space-y-2 text-[15px] font-semibold leading-relaxed text-slate-900 sm:text-base"
              />

              {/* Alternativas (A - E) */}
              <div className="mt-6 space-y-2.5">
                {questaoAtual.alternativas.map((alt) => {
                  const selecionada = letraMarcada === alt.letra;
                  const riscada = letrasRiscadas.includes(alt.letra);

                  return (
                    <div
                      key={alt.letra}
                      onClick={() => selecionarAlternativa(alt.letra)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          selecionarAlternativa(alt.letra);
                        }
                      }}
                      className={`group flex cursor-pointer items-start justify-between gap-3 rounded-xl border p-3.5 transition-all ${
                        selecionada
                          ? "border-blue-700 bg-blue-50/90 ring-2 ring-blue-700/15"
                          : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <span
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-extrabold transition ${
                            selecionada
                              ? "bg-blue-800 text-white"
                              : "border border-slate-200 bg-slate-100 text-slate-700 group-hover:border-slate-300"
                          }`}
                        >
                          {alt.letra}
                        </span>
                        <span
                          className={`pt-0.5 text-sm leading-relaxed ${
                            riscada
                              ? "text-slate-400 line-through"
                              : selecionada
                                ? "font-semibold text-slate-900"
                                : "text-slate-700"
                          }`}
                        >
                          {alt.texto}
                        </span>
                      </div>

                      {/* Botão Riscar Alternativa (recurso muito querido por concurseiros) */}
                      <button
                        type="button"
                        onClick={(e) => toggleRiscar(e, alt.letra)}
                        title="Riscar alternativa eliminada"
                        className={`shrink-0 rounded-lg p-1.5 transition ${
                          riscada
                            ? "bg-rose-100 text-rose-700"
                            : "text-slate-300 hover:bg-slate-100 hover:text-slate-600"
                        }`}
                      >
                        <Scissors className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Rodapé de Navegação */}
              <div className="mt-7 flex items-center justify-between border-t border-slate-100 pt-5">
                <button
                  type="button"
                  disabled={indiceAtual === 0}
                  onClick={() => setIndiceAtual((i) => Math.max(0, i - 1))}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-50 disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Anterior
                </button>

                {indiceAtual < questoes.length - 1 ? (
                  <button
                    type="button"
                    onClick={() =>
                      setIndiceAtual((i) => Math.min(questoes.length - 1, i + 1))
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl bg-blue-900 px-5 py-2 text-xs font-bold text-white transition hover:bg-blue-800"
                  >
                    Próxima Questão
                    <ChevronRight className="h-4 w-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setFinalizado(true)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2 text-xs font-bold text-white transition hover:bg-emerald-700"
                  >
                    Ver Minha Nota Agora
                    <CheckCircle2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Banner horizontal abaixo da questão no modo Free */}
            {modoPreview === "free" && (
              <AdSlotPreview
                format="horizontal"
                label="Banner discreto abaixo da navegação (nunca em cima das alternativas)"
              />
            )}
          </div>

          {/* Barra Lateral: Gabarito Rápido + AdSense Sidebar */}
          <aside className="space-y-5 lg:col-span-4">
            {/* Mapa da Prova */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Cartão de Respostas
              </h2>
              <p className="mt-1 text-[11px] text-slate-500">
                Clique no número para pular direto para a questão.
              </p>

              <div className="mt-4 grid grid-cols-5 gap-2">
                {questoes.map((q, idx) => {
                  const marcada = respostas[q.id];
                  const revisao = marcadasRevisao[q.id];
                  const atual = idx === indiceAtual;

                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => setIndiceAtual(idx)}
                      className={`relative flex h-10 items-center justify-center rounded-xl font-mono text-xs font-bold transition ${
                        atual
                          ? "border-2 border-blue-700 bg-blue-50 text-blue-900"
                          : marcada
                            ? "bg-blue-900 text-white"
                            : "border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
                      }`}
                    >
                      {idx + 1}
                      {marcada && (
                        <span className="ml-0.5 text-[10px] opacity-80">
                          {marcada}
                        </span>
                      )}
                      {revisao && (
                        <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-amber-500 ring-2 ring-white" />
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 flex flex-wrap gap-3 border-t border-slate-100 pt-3 text-[11px] text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <span className="h-2.5 w-2.5 rounded-sm bg-blue-900" /> Respondida
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-500" /> Revisar
                </span>
              </div>
            </div>

            {/* Bloco Sidebar do AdSense (só no Free!) */}
            {modoPreview === "free" ? (
              <AdSlotPreview format="sidebar" />
            ) : (
              <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5">
                <div className="flex items-center gap-2 text-xs font-extrabold text-amber-900">
                  <Crown className="h-4 w-4 text-amber-600" />
                  Modo Foco PRO Ativo
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-amber-900/80">
                  Zero anúncios na tela, simulados ilimitados e todas as explicações
                  liberadas ao finalizar.
                </p>
              </div>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}
