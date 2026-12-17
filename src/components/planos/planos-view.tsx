"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  CheckCircle2,
  XCircle,
  Crown,
  Zap,
  ShieldCheck,
  Award,
  ChevronDown,
  QrCode,
  CreditCard,
} from "lucide-react";
import { LottieIcon } from "@/components/ui/lottie-icon";
import {
  LOTTIE_ESTRELA_PRO,
  LOTTIE_CHECK_APROVACAO,
} from "@/data/lottie-animations";
import { Reveal } from "@/components/ui/reveal";

const COMPARATIVO_LINHAS = [
  {
    recurso: "Questões por dia",
    free: "Até 10/dia",
    passe: "Ilimitadas (90 dias)",
    pro: "Ilimitadas",
  },
  {
    recurso: "Cronômetro & Cartão de Respostas",
    free: true,
    passe: true,
    pro: true,
  },
  {
    recurso: "Gabarito oficial (Letra A–E)",
    free: true,
    passe: true,
    pro: true,
  },
  {
    recurso: "Explicação alternativa por alternativa",
    free: false,
    passe: true,
    pro: true,
  },
  {
    recurso: "Caderno Automático de Erros",
    free: false,
    passe: true,
    pro: true,
  },
  {
    recurso: "Raio-X de acertos por banca e assunto",
    free: false,
    passe: true,
    pro: true,
  },
  {
    recurso: "Navegação 100% sem anúncios",
    free: false,
    passe: true,
    pro: true,
  },
];

const FAQS = [
  {
    q: "O Passe Reta Final de R$ 44,90 (90 dias) renova automaticamente?",
    a: "Não. É um pagamento único no Pix que libera todos os recursos PRO por 90 dias corridos (um ciclo completo de edital). Depois desse prazo sua conta volta para o Plano Grátis sem cobrança surpresa.",
  },
  {
    q: "Posso cancelar a assinatura PRO quando passar na prova?",
    a: "Sim, a qualquer momento em 1 clique dentro da sua conta, sem multa e sem burocracia.",
  },
  {
    q: "De onde vêm as questões e os comentários?",
    a: "Os enunciados e gabaritos são extraídos de provas públicas oficiais (FGV, Cebraspe, Vunesp, Cesgranrio, FCC, etc.), e os comentários são estruturados alternativa por alternativa para mostrar exatamente onde está a pegadinha.",
  },
  {
    q: "Preciso cadastrar cartão para usar o site grátis?",
    a: "Não. Você já pode resolver até 10 questões grátis por dia sem nem criar conta. A assinatura só entra quando você quiser treinar sem limites e destravar as explicações completas.",
  },
];

export function PlanosView() {
  const [ciclo, setCiclo] = useState<"mensal" | "semestral" | "anual">("anual");
  const [feedbackPlano, setFeedbackPlano] = useState<string | null>(null);

  return (
    <div className="space-y-14 pb-16">
      {/* ─── HEADER ICE-BLUE EM 2 COLUNAS COM FOTO MESCLADA ─── */}
      <section className="relative overflow-hidden border-b border-blue-100 bg-gradient-to-br from-[#EEF4FF] via-[#F5F8FF] to-[#E2ECFF]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-blue-300/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-20 left-1/3 h-64 w-64 rounded-full bg-emerald-200/20 blur-3xl"
        />

        <div className="relative mx-auto max-w-6xl px-4 pt-10 pb-8 sm:px-6 lg:pt-12 lg:pb-0">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            {/* Esquerda: Copy + Toggle Mensal/Anual */}
            <Reveal
              immediate
              yOffset={10}
              className="space-y-5 text-center lg:col-span-6 lg:pb-12 lg:text-left"
            >
              <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl lg:text-[34px] lg:leading-[1.18]">
                Invista menos que uma taxa de inscrição e{" "}
                <span className="relative inline-block text-blue-800">
                  treine sem limites
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 240 14"
                    fill="none"
                    className="absolute -bottom-1.5 left-0 h-2.5 w-full text-emerald-500"
                    preserveAspectRatio="none"
                  >
                    <path
                      d="M3 10.5C68 3.5 170 1.5 237 8.5"
                      stroke="currentColor"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </h1>

              <p className="mx-auto max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base lg:mx-0">
                Comece grátis todo dia com anúncios ou desbloqueie o gabarito comentado, o
                Caderno de Erros e o Modo Foco por metade do preço dos cursinhos
                tradicionais.
              </p>

              {/* Micro-âncora de preço */}
              <div className="pt-1">
                <div className="flex items-center justify-center gap-2 text-xs font-medium text-slate-600 lg:justify-start">
                  <LottieIcon
                    animationData={LOTTIE_CHECK_APROVACAO}
                    className="h-5 w-5 shrink-0"
                  />
                  <span>
                    Acesso completo por{" "}
                    <strong className="font-bold text-slate-900">
                      menos de R$ 0,50/dia
                    </strong>{" "}
                    no anual à vista • Sem fidelidade no mensal
                  </span>
                </div>
              </div>
            </Reveal>

            {/* Direita: Foto de Conquista Mesclada (limpa, sem cards em cima) */}
            <Reveal
              immediate
              delay={100}
              yOffset={10}
              className="relative flex items-end justify-center lg:col-span-6 lg:self-end"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-4 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-gradient-to-tr from-emerald-200/55 via-sky-100/60 to-blue-200/60 blur-xl sm:h-80 sm:w-80"
              />

              <div className="relative w-full max-w-[540px]">
                <div
                  className="relative aspect-[16/10] w-full overflow-hidden"
                  style={{
                    WebkitMaskImage:
                      "radial-gradient(ellipse 74% 80% at 52% 52%, rgba(0,0,0,1) 48%, rgba(0,0,0,0.85) 66%, rgba(0,0,0,0) 96%)",
                    maskImage:
                      "radial-gradient(ellipse 74% 80% at 52% 52%, rgba(0,0,0,1) 48%, rgba(0,0,0,0.85) 66%, rgba(0,0,0,0) 96%)",
                  }}
                >
                  <Image
                    src="/images/conquista-aprovacao.webp"
                    alt="Concurseiro comemorando evolução nos simulados pelo notebook"
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover object-center scale-[1.02]"
                  />
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ─── FEEDBACK PROTOTIPO SE CLICAR ─── */}
      {feedbackPlano && (
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <div className="flex items-center justify-between gap-4 rounded-2xl border border-blue-200 bg-blue-50 px-5 py-3.5 text-xs font-medium text-blue-950">
            <span>{feedbackPlano}</span>
            <button
              type="button"
              onClick={() => setFeedbackPlano(null)}
              className="shrink-0 font-bold text-blue-800 hover:underline"
            >
              Fechar
            </button>
          </div>
        </div>
      )}

      {/* ─── CARDS DE PREÇO (3 COLUNAS COM PRO EM DESTAQUE NAVY) ─── */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Toggle Mensal vs Anual */}
        <div className="mb-8 flex justify-center">
          <div className="inline-flex items-center rounded-2xl border border-blue-200 bg-white p-1.5 shadow-xs">
            <button
              type="button"
              onClick={() => setCiclo("mensal")}
              className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                ciclo === "mensal"
                  ? "bg-blue-900 text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Plano Mensal
            </button>
            <button
              type="button"
              onClick={() => setCiclo("semestral")}
              className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                ciclo === "semestral"
                  ? "bg-blue-900 text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Plano Semestral
            </button>
            <button
              type="button"
              onClick={() => setCiclo("anual")}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
                ciclo === "anual"
                  ? "bg-blue-900 text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Plano Anual
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                  ciclo === "anual"
                    ? "bg-emerald-500 text-white"
                    : "bg-emerald-100 text-emerald-800"
                }`}
              >
                -25% OFF
              </span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-3">
          {/* 1. PLANO GRÁTIS */}
          <Reveal delay={0} className="flex flex-col">
          <div className="flex flex-1 flex-col justify-between rounded-3xl border border-slate-200 bg-white p-7 shadow-xs transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md">
            <div className="space-y-5">
              <div>
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-slate-500">
                  Grátis
                </span>
                <div className="mt-2 flex items-baseline gap-1">
                  <span className="text-4xl font-black text-slate-900">R$ 0</span>
                  <span className="text-xs font-semibold text-slate-500">/para sempre</span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-500">
                  Mantido por anúncios discretos. Ideal para testar e resolver um simulado
                  rápido por dia.
                </p>
              </div>

              <ul className="space-y-3 border-t border-slate-100 pt-5 text-xs text-slate-700">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                  <span>Até 10 questões grátis todos os dias</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                  <span>Cronômetro e cartão de respostas clicável</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                  <span>Nota final e gabarito oficial (A–E)</span>
                </li>
                <li className="flex items-start gap-2.5 text-slate-400">
                  <XCircle className="h-4 w-4 shrink-0" />
                  <span>Sem comentário alternativa por alternativa</span>
                </li>
                <li className="flex items-start gap-2.5 text-slate-400">
                  <XCircle className="h-4 w-4 shrink-0" />
                  <span>Sem Caderno Automático de Erros</span>
                </li>
              </ul>
            </div>

            <Link
              href="/"
              className="mt-7 inline-flex h-11 w-full items-center justify-center rounded-xl border border-slate-300 bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-800 transition hover:bg-slate-100"
            >
              Treinar Grátis Agora
            </Link>
          </div>
          </Reveal>

          {/* 2. ASSINATURA PRO (DESTAQUE NAVY) */}
          <Reveal delay={90} className="flex flex-col">
          <div className="flex flex-1 flex-col justify-between overflow-hidden rounded-3xl bg-gradient-to-b from-blue-950 via-blue-900 to-blue-900 text-white shadow-2xl shadow-blue-950/25 ring-2 ring-blue-700 transition-all duration-300 hover:-translate-y-0.5 lg:-my-3">
            {/* Linha superior em degradê + faixa de destaque integrada */}
            <div className="h-1.5 w-full bg-gradient-to-r from-emerald-400 via-teal-300 to-amber-400" />
            <div className="flex items-center justify-between border-b border-white/10 bg-gradient-to-r from-emerald-500/15 via-blue-900/40 to-amber-500/10 px-7 py-3.5">
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/35">
                  <Award className="h-4 w-4" />
                </span>
                <div className="leading-tight">
                  <span className="block text-[11px] font-extrabold uppercase tracking-wider text-emerald-300">
                    Melhor Custo-Benefício
                  </span>
                  <span className="block text-[10px] font-medium text-blue-200/80">
                    Plano mais escolhido pelos aprovados
                  </span>
                </div>
              </div>
              <LottieIcon
                animationData={LOTTIE_ESTRELA_PRO}
                className="h-7 w-7 shrink-0"
              />
            </div>

            <div className="flex flex-1 flex-col justify-between p-7">
            <div className="space-y-5">
              <div>
                <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider text-amber-300">
                  <Crown className="h-4 w-4" /> Prova de Concurso PRO
                </span>

                {ciclo === "anual" ? (
                  <>
                    <div className="mt-2.5 flex items-baseline gap-1.5">
                      <span className="text-4xl font-black tracking-tight text-white">
                        R$ 179
                      </span>
                      <span className="text-xs font-medium text-blue-200">
                        à vista no Pix
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs font-semibold text-emerald-300">
                      Equivale a R$ 14,92/mês por 12 meses de PRO
                    </p>
                    <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/30 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-200">
                      Menos de R$ 0,50 por dia de treino
                    </div>
                  </>
                ) : ciclo === "semestral" ? (
                  <>
                    <div className="mt-2.5 flex items-baseline gap-1.5">
                      <span className="text-4xl font-black tracking-tight text-white">
                        R$ 99
                      </span>
                      <span className="text-xs font-medium text-blue-200">
                        à vista no Pix
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs font-semibold text-emerald-300">
                      Equivale a R$ 16,50/mês por 6 meses de PRO
                    </p>
                    <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/30 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-200">
                      Sem cartão e sem renovação automática
                    </div>
                  </>
                ) : (
                  <>
                    <div className="mt-2.5 flex items-baseline gap-1.5">
                      <span className="text-4xl font-black tracking-tight text-white">
                        R$ 19,90
                      </span>
                      <span className="text-xs font-medium text-blue-200">/mês</span>
                    </div>
                    <p className="mt-1.5 text-xs text-blue-200">
                      No cartão recorrente. Cancele em 1 clique quando quiser, sem
                      fidelidade.
                    </p>
                  </>
                )}
              </div>

              <ul className="space-y-3 border-t border-white/15 pt-5 text-xs text-blue-50">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                  <span>
                    <strong className="text-white">Simulados ilimitados</strong> todos os
                    dias e por banca
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                  <span>
                    <strong className="text-white">Gabarito comentado completo:</strong>{" "}
                    entenda por que a certa está certa e o erro das outras 4
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                  <span>
                    <strong className="text-white">Caderno Automático de Erros:</strong>{" "}
                    gere um simulado só com as que você errou
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                  <span>Raio-X de desempenho por matéria e assunto</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                  <span>
                    <strong className="text-white">Modo Foco 100% sem anúncios</strong>
                  </span>
                </li>
              </ul>
            </div>

            <div className="mt-7 space-y-2.5">
              <button
                type="button"
                onClick={() =>
                  setFeedbackPlano(
                    ciclo === "anual"
                      ? "Protótipo: checkout do Plano PRO Anual (R$ 179 à vista no Pix) pronto para conectar ao gateway."
                      : ciclo === "semestral"
                        ? "Protótipo: checkout do Plano PRO Semestral (R$ 99 à vista no Pix) pronto para conectar ao gateway."
                        : "Protótipo: checkout do Plano PRO Mensal (R$ 19,90/mês no cartão recorrente) pronto para conectar ao gateway."
                  )
                }
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 text-xs font-extrabold uppercase tracking-wider text-white shadow-lg shadow-emerald-950/30 transition hover:bg-emerald-400"
              >
                {ciclo === "mensal" ? (
                  <CreditCard className="h-4 w-4" />
                ) : (
                  <QrCode className="h-4 w-4" />
                )}
                {ciclo === "anual"
                  ? "Assinar PRO Anual (R$ 179 Pix)"
                  : ciclo === "semestral"
                    ? "Assinar PRO Semestral (R$ 99 Pix)"
                    : "Assinar PRO Mensal (R$ 19,90)"}
              </button>
              <p className="text-center text-[11px] text-blue-200/80">
                Liberação imediata após confirmação do pagamento
              </p>
            </div>
            </div>
          </div>
          </Reveal>

          {/* 3. PASSE RETA FINAL 90 DIAS (CICLO DE EDITAL) */}
          <Reveal delay={180} className="flex flex-col">
          <div className="flex flex-1 flex-col justify-between rounded-3xl border border-slate-200 bg-white p-7 shadow-xs transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md">
            <div className="space-y-5">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase text-amber-800">
                  <Zap className="h-3.5 w-3.5" /> Reta Final • 90 Dias
                </span>
                <div className="mt-2.5 flex items-baseline gap-1.5">
                  <span className="text-4xl font-black text-slate-900">R$ 44,90</span>
                  <span className="text-xs font-semibold text-slate-500">
                    único no Pix
                  </span>
                </div>
                <p className="mt-1 text-xs font-semibold text-emerald-700">
                  Equivale a R$ 14,96/mês (25% off vs 3 meses avulsos)
                </p>
                <p className="mt-2 text-xs leading-relaxed text-slate-500">
                  Cobre um ciclo completo de edital (3 meses) para quem{" "}
                  <strong className="text-slate-800">não quer assinatura nem cartão</strong>.
                </p>
              </div>

              <ul className="space-y-3 border-t border-slate-100 pt-5 text-xs text-slate-700">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                  <span>Todos os recursos PRO por 90 dias corridos</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                  <span>Não pede cartão de crédito (paga via Pix na hora)</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                  <span>Expira automaticamente — zero cobrança surpresa</span>
                </li>
              </ul>
            </div>

            <button
              type="button"
              onClick={() =>
                setFeedbackPlano(
                  "Protótipo: geração de QR Code Pix de R$ 44,90 para o Passe Reta Final 90 dias (Ciclo de Edital) pronta para integração."
                )
              }
              className="mt-7 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-slate-900 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-blue-900"
            >
              <QrCode className="h-4 w-4 text-amber-300" />
              Gerar Pix R$ 44,90 (90 dias)
            </button>
          </div>
          </Reveal>
        </div>

        <p className="mt-6 text-center text-xs text-slate-500">
          * Os valores dos planos podem sofrer reajustes futuros sem aviso prévio.
          Assinaturas ativas mantêm o valor contratado até o fim do ciclo vigente.
        </p>
      </section>

      {/* ─── TABELA COMPARATIVA RÁPIDA ─── */}
      <Reveal delay={60}>
      <section className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xs">
          <div className="border-b border-slate-100 px-6 py-5">
            <h2 className="text-lg font-extrabold text-slate-900">
              Comparativo Rápido dos Planos
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-6 py-3.5">Recurso</th>
                  <th className="px-4 py-3.5 text-center">Grátis</th>
                  <th className="px-4 py-3.5 text-center">Passe 90d</th>
                  <th className="px-4 py-3.5 text-center text-blue-900">PRO</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {COMPARATIVO_LINHAS.map((row) => (
                  <tr key={row.recurso} className="hover:bg-slate-50/70">
                    <td className="px-6 py-3.5 font-semibold text-slate-800">
                      {row.recurso}
                    </td>
                    {(["free", "passe", "pro"] as const).map((col) => {
                      const val = row[col];
                      return (
                        <td key={col} className="px-4 py-3.5 text-center">
                          {typeof val === "string" ? (
                            <span
                              className={`font-semibold ${
                                col === "pro" ? "text-blue-900" : "text-slate-600"
                              }`}
                            >
                              {val}
                            </span>
                          ) : val ? (
                            <CheckCircle2 className="mx-auto h-4 w-4 text-emerald-600" />
                          ) : (
                            <span className="text-slate-300">—</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
      </Reveal>

      {/* ─── GARANTIA + BANNER MESCLADO ─── */}
      <Reveal delay={60}>
      <section className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="relative overflow-hidden rounded-3xl border border-blue-100 bg-gradient-to-r from-[#EEF4FF] via-[#F4F8FF] to-white shadow-xs">
          <div className="grid grid-cols-1 items-center md:grid-cols-12">
            <div className="relative h-52 w-full md:col-span-5 md:h-full md:min-h-[220px]">
              <div
                className="relative h-full w-full"
                style={{
                  WebkitMaskImage:
                    "linear-gradient(to right, rgba(0,0,0,1) 45%, rgba(0,0,0,0) 100%)",
                  maskImage:
                    "linear-gradient(to right, rgba(0,0,0,1) 45%, rgba(0,0,0,0) 100%)",
                }}
              >
                <Image
                  src="/images/gabarito-mesa.webp"
                  alt="Preparação estratégica para dia de prova com gabarito e cronômetro"
                  fill
                  sizes="(max-width: 768px) 100vw, 40vw"
                  className="object-cover"
                />
              </div>
            </div>
            <div className="space-y-3 p-6 sm:p-8 md:col-span-7">
              <div className="inline-flex items-center gap-2 text-xs font-bold text-emerald-700">
                <ShieldCheck className="h-4 w-4 shrink-0" />
                Metade do preço dos grandes bancos de questões
              </div>
              <h2 className="text-xl font-extrabold text-slate-900">
                Feito para quem quer praticar provas de verdade sem pagar R$ 50+/mês
              </h2>
              <p className="text-xs leading-relaxed text-slate-600 sm:text-sm">
                Sem videoaulas infinitas ou assinaturas presas que você não usa. Você
                entra, faz simulados cronometrados com base oficial das bancas e foca 100%
                em subir sua nota no dia da prova.
              </p>
            </div>
          </div>
        </div>
      </section>
      </Reveal>

      {/* ─── FAQ RÁPIDO ─── */}
      <Reveal delay={60}>
      <section className="mx-auto max-w-4xl space-y-4 px-4 sm:px-6">
        <h2 className="text-center text-xl font-extrabold text-slate-900">
          Dúvidas Frequentes
        </h2>
        <div className="space-y-2.5">
          {FAQS.map((item) => (
            <details
              key={item.q}
              className="group rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-2xs"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-bold text-slate-900">
                <span>{item.q}</span>
                <ChevronDown className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-open:rotate-180" />
              </summary>
              <p className="mt-2.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                {item.a}
              </p>
            </details>
          ))}
        </div>
      </section>
      </Reveal>
    </div>
  );
}
