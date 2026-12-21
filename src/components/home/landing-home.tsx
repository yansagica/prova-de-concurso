"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  BarChart3,
  BookOpenCheck,
  Check,
  Clock3,
  RotateCcw,
  ShieldCheck,
  Target,
} from "lucide-react";

const FEATURES = [
  {
    icon: BookOpenCheck,
    title: "Gabarito comentado",
    description:
      "Entenda por que a alternativa correta está certa e onde as demais tentam induzir ao erro.",
  },
  {
    icon: RotateCcw,
    title: "Revisão dos seus erros",
    description:
      "As questões erradas voltam para uma fila de revisão, sem você precisar montar listas manualmente.",
  },
  {
    icon: BarChart3,
    title: "Desempenho por assunto",
    description:
      "Identifique quais disciplinas estão custando pontos e direcione o próximo treino.",
  },
];

const STEPS = [
  ["01", "Escolha o treino", "Filtre por banca, disciplina ou prova publicada."],
  ["02", "Resolva no cronômetro", "Treine ritmo, leitura e decisão sob pressão."],
  ["03", "Revise o que errou", "Use o comentário e refaça os pontos fracos."],
];

export function LandingHome() {
  const [resposta, setResposta] = useState<"C" | "E" | null>(null);
  const acertou = resposta === "C";

  return (
    <div className="bg-white text-slate-950">
      <section className="border-b border-slate-200 bg-[linear-gradient(135deg,#EEF4FF_0%,#FFFFFF_56%,#ECFDF5_100%)]">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-14 sm:px-8 lg:grid-cols-[1.02fr_.98fr] lg:px-10 lg:py-20">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.12em] text-blue-900">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Questões reais comentadas
            </span>
            <h1 className="mt-6 max-w-2xl text-4xl font-extrabold leading-[1.04] tracking-[-0.045em] sm:text-5xl lg:text-[56px]">
              Treine pela banca.
              <span className="block text-blue-800">Corrija pelo erro.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">
              Resolva questões oficiais no cronômetro, entenda a pegadinha de
              cada alternativa e transforme seus erros em revisão direcionada.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/simulados"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 text-sm font-extrabold text-white shadow-sm transition hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-600/20"
              >
                Resolver questões grátis
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/planos"
                className="inline-flex h-12 items-center justify-center rounded-xl border border-slate-300 bg-white px-6 text-sm font-extrabold text-slate-800 transition hover:border-blue-300 hover:text-blue-900 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-700/15"
              >
                Conhecer o PRO
              </Link>
            </div>
            <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold text-slate-600">
              {["10 questões grátis por dia", "Sem cartão para começar", "Gabarito comentado"].map(
                (item) => (
                  <li key={item} className="inline-flex items-center gap-1.5">
                    <Check className="h-4 w-4 text-emerald-600" />
                    {item}
                  </li>
                )
              )}
            </ul>
          </div>

          <div>
            <div className="relative aspect-[16/9] overflow-hidden rounded-3xl border border-white shadow-[0_24px_60px_rgba(11,45,99,0.16)]">
              <Image
                src="/images/home-hero.jpg"
                alt="Estudante resolvendo simulado no QuestãoProva"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
            <div className="relative z-10 mx-3 -mt-10 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_24px_60px_rgba(11,45,99,0.14)] sm:mx-6">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-extrabold text-emerald-700">
                Teste agora
              </span>
              <span className="inline-flex items-center gap-1.5 text-sm font-extrabold tabular-nums text-blue-900">
                <Clock3 className="h-4 w-4" /> 01:58
              </span>
            </div>
            <div className="p-5 sm:p-7">
              <p className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-slate-500">
                Cebraspe · Direito Administrativo
              </p>
              <p className="mt-3 text-lg font-bold leading-7">
                A publicidade dos atos administrativos é requisito de eficácia,
                e não de validade do ato.
              </p>
              <div className="mt-6 space-y-3">
                {(["C", "E"] as const).map((letra) => {
                  const selecionada = resposta === letra;
                  const correta = letra === "C";
                  return (
                    <button
                      key={letra}
                      type="button"
                      onClick={() => setResposta(letra)}
                      aria-pressed={selecionada}
                      className={`flex w-full items-center gap-3 rounded-xl border p-3.5 text-left text-sm font-bold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-700/15 ${
                        resposta && correta
                          ? "border-emerald-500 bg-emerald-50 text-emerald-950"
                          : selecionada
                            ? "border-rose-500 bg-rose-50 text-rose-950"
                            : "border-slate-200 bg-white hover:border-blue-300 hover:bg-blue-50/50"
                      }`}
                    >
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-blue-50 font-extrabold text-blue-900">
                        {letra}
                      </span>
                      {letra === "C" ? "Certo" : "Errado"}
                    </button>
                  );
                })}
              </div>
              {resposta && (
                <div
                  className={`mt-5 rounded-xl p-4 text-sm leading-6 ${
                    acertou
                      ? "bg-emerald-50 text-emerald-950"
                      : "bg-rose-50 text-rose-950"
                  }`}
                  role="status"
                >
                  <strong>{acertou ? "Você acertou. " : "Quase lá. "}</strong>
                  Em regra, a publicidade condiciona a eficácia do ato. A
                  validade depende de competência, finalidade, forma, motivo e
                  objeto.
                </div>
              )}
            </div>
            </div>
          </div>
        </div>
      </section>

      <section aria-label="Resumo da plataforma" className="border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-2 px-5 sm:px-8 lg:grid-cols-4 lg:px-10">
          {[
            ["120+", "questões publicadas"],
            ["Cebraspe", "banca inicial"],
            ["10/dia", "no plano gratuito"],
            ["R$ 19,90", "PRO mensal"],
          ].map(([valor, rotulo], index) => (
            <div
              key={rotulo}
              className={`py-6 ${index % 2 === 0 ? "pr-5" : "border-l border-slate-200 pl-5"} lg:border-l lg:px-7 lg:first:border-l-0 lg:first:pl-0`}
            >
              <strong className="block text-2xl font-extrabold tracking-tight">{valor}</strong>
              <span className="mt-1 block text-xs font-bold uppercase tracking-wide text-slate-500">
                {rotulo}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-10 lg:py-20">
        <div className="grid gap-6 lg:grid-cols-[.85fr_1.15fr] lg:items-end">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-emerald-700">
              Método de revisão
            </p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-[-0.035em] sm:text-4xl">
              Feito para revisar, não só responder.
            </h2>
          </div>
          <p className="max-w-xl text-base leading-7 text-slate-600 lg:justify-self-end">
            O valor não está em acumular questões. Está em descobrir o padrão
            dos seus erros e voltar neles até o assunto deixar de custar pontos.
          </p>
        </div>
        <div className="mt-10 grid items-center gap-6 lg:grid-cols-[.9fr_1.1fr]">
          <div className="relative aspect-[16/10] overflow-hidden rounded-3xl border border-slate-200 bg-blue-50">
            <Image
              src="/images/home-diferenciais.jpg"
              alt="Painel de desempenho e revisão de erros do QuestãoProva"
              fill
              sizes="(max-width: 1024px) 100vw, 42vw"
              className="object-cover"
            />
          </div>
          <div className="grid gap-4">
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <article
                key={feature.title}
                className="rounded-2xl border border-slate-200 bg-white p-6 transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-[0_16px_40px_rgba(11,45,99,0.08)]"
              >
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-blue-50 text-blue-800">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-5 text-lg font-extrabold tracking-tight">{feature.title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{feature.description}</p>
              </article>
            );
          })}
          </div>
        </div>
      </section>

      <section className="border-y border-slate-200 bg-slate-50">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:px-8 lg:grid-cols-[.8fr_1.2fr] lg:px-10">
          <div>
            <Target className="h-8 w-8 text-blue-800" />
            <h2 className="mt-4 text-3xl font-extrabold tracking-[-0.035em]">
              Um fluxo simples para estudar todos os dias.
            </h2>
            <p className="mt-4 max-w-md leading-7 text-slate-600">
              Sem montar planilha, sem caçar gabarito em PDF e sem perder o que
              você errou na semana passada.
            </p>
            <div className="relative mt-8 aspect-[4/3] overflow-hidden rounded-3xl border border-slate-200">
              <Image
                src="/images/home-steps.jpg"
                alt="Ambiente de simulado cronometrado no QuestãoProva"
                fill
                sizes="(max-width: 1024px) 100vw, 38vw"
                className="object-cover"
              />
            </div>
          </div>
          <ol className="divide-y divide-slate-200 border-y border-slate-200 bg-white px-6">
            {STEPS.map(([numero, titulo, descricao]) => (
              <li key={numero} className="grid gap-3 py-6 sm:grid-cols-[64px_1fr] sm:items-start">
                <span className="font-mono text-sm font-extrabold text-emerald-700">{numero}</span>
                <div>
                  <h3 className="font-extrabold">{titulo}</h3>
                  <p className="mt-1 text-sm leading-6 text-slate-600">{descricao}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-10">
        <div className="grid items-center gap-8 overflow-hidden rounded-3xl bg-[#0B2D63] p-7 text-white sm:p-10 lg:grid-cols-[1fr_.85fr_auto]">
          <div>
            <p className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.14em] text-emerald-300">
              <ShieldCheck className="h-4 w-4" /> Preço claro, sem fidelidade no mensal
            </p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-[-0.035em]">
              Comece grátis. Assine quando o treino pedir mais.
            </h2>
            <p className="mt-3 max-w-2xl leading-7 text-blue-100">
              O PRO libera questões ilimitadas, comentários completos e revisão
              automática dos erros.
            </p>
          </div>
          <div className="relative aspect-[16/10] overflow-hidden rounded-2xl">
            <Image
              src="/images/home-cta.jpg"
              alt="Estudantes comemorando evolução nos simulados"
              fill
              sizes="(max-width: 1024px) 100vw, 34vw"
              className="object-cover"
            />
          </div>
          <div className="lg:text-right">
            <p className="text-sm font-bold text-blue-200">a partir de</p>
            <p className="text-4xl font-extrabold tracking-tight">R$ 19,90<span className="text-base text-blue-200">/mês</span></p>
            <Link
              href="/planos"
              className="mt-5 inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-emerald-500 px-6 text-sm font-extrabold text-white transition hover:bg-emerald-400"
            >
              Ver planos <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
