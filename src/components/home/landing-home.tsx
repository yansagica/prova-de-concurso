"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  BookOpenCheck,
  Check,
  Clock3,
  RotateCcw,
  ShieldCheck,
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
      "As questões erradas voltam para uma fila de revisão, sem você montar listas manualmente.",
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

const STATS = [
  ["120+", "questões publicadas"],
  ["Cebraspe", "banca inicial"],
  ["10/dia", "no plano gratuito"],
  ["R$ 19,90", "PRO mensal"],
];

export function LandingHome() {
  const [resposta, setResposta] = useState<"C" | "E" | null>(null);
  const acertou = resposta === "C";

  return (
    <div className="bg-white text-slate-950">
      <section className="relative overflow-hidden border-b border-blue-100 bg-[linear-gradient(120deg,#EAF1FF_0%,#F8FBFF_52%,#E9F8F0_100%)]">
        <div
          aria-hidden="true"
          className="absolute -right-40 -top-40 h-[480px] w-[480px] rounded-full bg-blue-300/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-48 left-[38%] h-[420px] w-[420px] rounded-full bg-emerald-300/20 blur-3xl"
        />
        <div className="relative mx-auto grid max-w-[1440px] items-center gap-12 px-5 py-14 sm:px-8 lg:grid-cols-[.92fr_1.08fr] lg:px-12 lg:py-20 xl:gap-16">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white/90 px-3.5 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.13em] text-blue-900 shadow-sm">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Questões reais comentadas
            </span>
            <h1 className="mt-7 text-5xl font-extrabold leading-[0.98] tracking-[-0.05em] sm:text-6xl xl:text-[72px]">
              Treine pela banca.
              <span className="block text-blue-800">Corrija pelo erro.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">
              Resolva questões oficiais no cronômetro, entenda a pegadinha de
              cada alternativa e transforme seus erros em revisão direcionada.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/simulados"
                className="inline-flex h-14 items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-7 text-base font-extrabold text-white shadow-lg shadow-emerald-600/20 transition hover:-translate-y-0.5 hover:bg-emerald-700"
              >
                Resolver questões grátis
                <ArrowRight className="h-5 w-5" />
              </Link>
              <Link
                href="/planos"
                className="inline-flex h-14 items-center justify-center rounded-2xl border border-slate-300 bg-white px-7 text-base font-extrabold text-slate-800 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-300 hover:text-blue-900"
              >
                Conhecer o PRO
              </Link>
            </div>
            <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-sm font-bold text-slate-600">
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

          <div className="relative mx-auto w-full max-w-[760px] lg:mx-0">
            <div className="relative aspect-[16/10] overflow-hidden rounded-[28px] border-4 border-white shadow-[0_32px_80px_rgba(11,45,99,0.22)]">
              <Image
                src="/images/home-hero.jpg"
                alt="Estudante resolvendo simulado no QuestãoProva"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 54vw"
                className="object-cover"
              />
            </div>

            <div className="relative z-10 mx-4 -mt-16 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_28px_70px_rgba(11,45,99,0.20)] sm:mx-10 lg:absolute lg:-bottom-10 lg:left-[-28px] lg:mx-0 lg:mt-0 lg:w-[78%]">
              <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-extrabold text-emerald-700">
                  Teste agora
                </span>
                <span className="inline-flex items-center gap-1.5 text-sm font-extrabold tabular-nums text-blue-900">
                  <Clock3 className="h-4 w-4" /> 01:58
                </span>
              </div>
              <div className="p-5 sm:p-6">
                <p className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-slate-500">
                  Cebraspe · Direito Administrativo
                </p>
                <p className="mt-2 text-base font-bold leading-6 sm:text-lg sm:leading-7">
                  A publicidade dos atos administrativos é requisito de eficácia,
                  e não de validade do ato.
                </p>
                <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                  {(["C", "E"] as const).map((letra) => {
                    const selecionada = resposta === letra;
                    const correta = letra === "C";
                    return (
                      <button
                        key={letra}
                        type="button"
                        onClick={() => setResposta(letra)}
                        aria-pressed={selecionada}
                        className={`flex items-center gap-3 rounded-xl border p-3 text-left text-sm font-extrabold transition ${
                          resposta && correta
                            ? "border-emerald-500 bg-emerald-50 text-emerald-950"
                            : selecionada
                              ? "border-rose-500 bg-rose-50 text-rose-950"
                              : "border-slate-200 bg-white hover:border-blue-300 hover:bg-blue-50/50"
                        }`}
                      >
                        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-blue-50 text-blue-900">
                          {letra}
                        </span>
                        {letra === "C" ? "Certo" : "Errado"}
                      </button>
                    );
                  })}
                </div>
                {resposta && (
                  <p
                    className={`mt-4 rounded-xl p-3.5 text-sm leading-6 ${
                      acertou ? "bg-emerald-50 text-emerald-950" : "bg-rose-50 text-rose-950"
                    }`}
                    role="status"
                  >
                    <strong>{acertou ? "Você acertou. " : "Quase lá. "}</strong>
                    A publicidade condiciona a eficácia; a validade depende de
                    competência, finalidade, forma, motivo e objeto.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section aria-label="Resumo da plataforma" className="bg-[#0B2D63] text-white">
        <div className="mx-auto grid max-w-[1440px] grid-cols-2 px-5 sm:px-8 lg:grid-cols-4 lg:px-12">
          {STATS.map(([valor, rotulo], index) => (
            <div
              key={rotulo}
              className={`py-7 ${index % 2 === 1 ? "border-l border-white/15 pl-6" : "pr-6"} lg:border-l lg:px-8 lg:first:border-l-0 lg:first:pl-0`}
            >
              <strong className="block text-3xl font-extrabold tracking-tight">{valor}</strong>
              <span className="mt-1 block text-[11px] font-extrabold uppercase tracking-[0.12em] text-blue-200">
                {rotulo}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 lg:px-12 lg:py-24">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.15em] text-emerald-700">
              Método de revisão
            </p>
            <h2 className="mt-3 max-w-2xl text-4xl font-extrabold leading-[1.05] tracking-[-0.04em] sm:text-5xl">
              Feito para revisar, não só responder.
            </h2>
          </div>
          <p className="max-w-xl text-lg leading-8 text-slate-600">
            O valor não está em acumular questões. Está em descobrir o padrão
            dos seus erros e voltar neles até o assunto deixar de custar pontos.
          </p>
        </div>

        <div className="mt-12 grid items-stretch gap-6 lg:grid-cols-[1.05fr_.95fr]">
          <div className="relative min-h-[360px] overflow-hidden rounded-[28px] border border-slate-200 bg-blue-50 shadow-sm">
            <Image
              src="/images/home-diferenciais.jpg"
              alt="Painel de desempenho e revisão de erros do QuestãoProva"
              fill
              sizes="(max-width: 1024px) 100vw, 52vw"
              className="object-cover"
            />
          </div>
          <div className="grid gap-4">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <article
                  key={feature.title}
                  className="flex gap-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-[0_18px_45px_rgba(11,45,99,0.10)] sm:p-7"
                >
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-blue-50 text-blue-800">
                    <Icon className="h-6 w-6" />
                  </span>
                  <div>
                    <h3 className="text-xl font-extrabold tracking-tight">{feature.title}</h3>
                    <p className="mt-2 leading-7 text-slate-600">{feature.description}</p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="border-y border-slate-200 bg-slate-50">
        <div className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 lg:px-12 lg:py-24">
          <div className="grid items-center gap-10 lg:grid-cols-[.82fr_1.18fr] xl:gap-16">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.15em] text-emerald-700">
                Como funciona
              </p>
              <h2 className="mt-3 text-4xl font-extrabold leading-[1.05] tracking-[-0.04em] sm:text-5xl">
                Um fluxo simples para estudar todos os dias.
              </h2>
              <p className="mt-5 max-w-xl text-lg leading-8 text-slate-600">
                Sem montar planilha, sem caçar gabarito em PDF e sem perder o
                que você errou na semana passada.
              </p>
              <Link
                href="/simulados"
                className="mt-8 inline-flex h-12 items-center gap-2 rounded-xl bg-[#0B2D63] px-6 text-sm font-extrabold text-white transition hover:bg-blue-800"
              >
                Ver simulados <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="relative aspect-[16/9] overflow-hidden rounded-[28px] border border-slate-200 shadow-[0_24px_60px_rgba(11,45,99,0.14)]">
              <Image
                src="/images/home-steps.jpg"
                alt="Ambiente de simulado cronometrado no QuestãoProva"
                fill
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="object-cover"
              />
            </div>
          </div>

          <ol className="mt-10 grid gap-4 md:grid-cols-3">
            {STEPS.map(([numero, titulo, descricao]) => (
              <li key={numero} className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm">
                <span className="font-mono text-sm font-extrabold text-emerald-700">{numero}</span>
                <h3 className="mt-4 text-xl font-extrabold tracking-tight">{titulo}</h3>
                <p className="mt-2 leading-7 text-slate-600">{descricao}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 lg:px-12 lg:py-24">
        <div className="grid overflow-hidden rounded-[32px] bg-[#0B2D63] text-white shadow-[0_32px_80px_rgba(11,45,99,0.22)] lg:grid-cols-[1fr_.9fr]">
          <div className="flex flex-col justify-center p-8 sm:p-12 lg:p-14">
            <p className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.14em] text-emerald-300">
              <ShieldCheck className="h-4 w-4" /> Preço claro, sem fidelidade no mensal
            </p>
            <h2 className="mt-4 max-w-xl text-4xl font-extrabold leading-[1.05] tracking-[-0.04em] sm:text-5xl">
              Comece grátis. Assine quando o treino pedir mais.
            </h2>
            <p className="mt-5 max-w-xl text-lg leading-8 text-blue-100">
              O PRO libera questões ilimitadas, comentários completos e revisão
              automática dos erros.
            </p>
            <div className="mt-9 flex flex-col gap-5 sm:flex-row sm:items-center">
              <Link
                href="/planos"
                className="inline-flex h-14 items-center justify-center gap-2 rounded-2xl bg-emerald-500 px-7 text-base font-extrabold text-white transition hover:bg-emerald-400"
              >
                Ver planos <ArrowRight className="h-5 w-5" />
              </Link>
              <p>
                <span className="block text-sm font-bold text-blue-200">a partir de</span>
                <strong className="text-3xl font-extrabold tracking-tight">
                  R$ 19,90<span className="text-base text-blue-200">/mês</span>
                </strong>
              </p>
            </div>
          </div>
          <div className="relative min-h-[340px]">
            <Image
              src="/images/home-cta.jpg"
              alt="Estudantes comemorando evolução nos simulados"
              fill
              sizes="(max-width: 1024px) 100vw, 44vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
