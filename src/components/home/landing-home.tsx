"use client";

import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  BarChart3,
  BookOpenCheck,
  CheckCircle2,
  Clock,
  Crown,
  ShieldCheck,
  Sparkles,
  Target,
  Zap,
} from "lucide-react";
import { Reveal } from "@/components/ui/reveal";
import { LottieIcon } from "@/components/ui/lottie-icon";
import {
  LOTTIE_CHECK_APROVACAO,
  LOTTIE_ESTRELA_PRO,
  LOTTIE_RADAR_ATIVO,
} from "@/data/lottie-animations";

const BANCAS = [
  "FGV",
  "Cebraspe (Cespe)",
  "Vunesp",
  "Cesgranrio",
  "FCC",
  "IBFC",
];

const DIFERENCIAIS = [
  {
    icon: BookOpenCheck,
    title: "Gabarito Comentado Completo",
    description:
      "Entenda exatamente por que a alternativa certa está correta e onde está a pegadinha das outras 4 opções.",
  },
  {
    icon: Target,
    title: "Caderno Automático de Erros",
    description:
      "Cada questão que você erra vai direto para o seu caderno de revisão para gerar simulados focados.",
  },
  {
    icon: BarChart3,
    title: "Raio-X por Banca e Matéria",
    description:
      "Descubra quais disciplinas derrubam sua nota e acompanhe sua evolução percentual ao longo das semanas.",
  },
  {
    icon: Zap,
    title: "Modo Foco Sem Anúncios",
    description:
      "Treine com cronômetro e cartão de respostas igual ao dia da prova, em um ambiente limpo e sem distrações.",
  },
];

const PASSOS = [
  {
    num: "01",
    title: "Escolha a banca ou matéria",
    desc: "Filtre questões reais de provas anteriores por banca, órgão, disciplina ou nível.",
  },
  {
    num: "02",
    title: "Resolva no cronômetro",
    desc: "Pratique o gerenciamento de tempo com cartão de respostas interativo.",
  },
  {
    num: "03",
    title: "Corrija seus pontos fracos",
    desc: "Veja o gabarito comentado e refaça apenas as questões que você errou.",
  },
];

export function LandingHome() {
  return (
    <div className="space-y-16 pb-20">
      {/* ─── HERO DE VENDAS (2 COLUNAS COM FOTO) ─── */}
      <section className="relative overflow-hidden border-b border-blue-100 bg-gradient-to-br from-[#EEF4FF] via-[#F7FAFF] to-[#E3EDFF]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-blue-300/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-20 left-1/3 h-64 w-64 rounded-full bg-emerald-200/20 blur-3xl"
        />

        <div className="relative mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <Reveal
              immediate
              yOffset={10}
              className="space-y-5 text-center lg:col-span-6 lg:text-left"
            >
              <span className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white/85 px-3.5 py-1 text-xs font-bold text-blue-900 shadow-xs">
                <Sparkles className="h-3.5 w-3.5 text-emerald-600" />
                Plataforma de Simulados para Concursos Públicos
              </span>

              <h1 className="text-3xl font-black tracking-tight text-slate-900 sm:text-4xl lg:text-[42px] lg:leading-[1.12]">
                Treine como no dia da prova e{" "}
                <span className="text-blue-800">multiplique seus acertos</span>
              </h1>

              <p className="mx-auto max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base lg:mx-0">
                Resolva questões reais das principais bancas do país no
                cronômetro, entenda cada pegadinha com gabarito comentado e
                transforme seus erros em pontos na prova.
              </p>

              <div className="flex flex-col items-center justify-center gap-3 pt-1 sm:flex-row lg:justify-start">
                <Link
                  href="/simulados"
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-blue-800 px-6 text-xs font-extrabold uppercase tracking-wider text-white shadow-lg shadow-blue-900/20 transition hover:bg-blue-900 sm:w-auto"
                >
                  Começar Grátis Agora
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/planos"
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-6 text-xs font-extrabold uppercase tracking-wider text-slate-800 transition hover:bg-slate-50 sm:w-auto"
                >
                  <Crown className="h-4 w-4 text-amber-500" />
                  Conhecer Planos PRO
                </Link>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 pt-2 text-xs font-medium text-slate-600 lg:justify-start">
                <span className="inline-flex items-center gap-1.5">
                  <LottieIcon
                    animationData={LOTTIE_CHECK_APROVACAO}
                    className="h-5 w-5 shrink-0"
                  />
                  Até 15 questões grátis por dia
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  Sem cartão para testar
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-emerald-600" />
                  Cronômetro real
                </span>
              </div>
            </Reveal>

            <Reveal immediate yOffset={12} delay={80} className="lg:col-span-6">
              <div
                className="relative aspect-[16/10] w-full overflow-hidden rounded-3xl"
                style={{
                  WebkitMaskImage:
                    "linear-gradient(to right, rgba(0,0,0,0) 0%, rgba(0,0,0,0.88) 26%, rgba(0,0,0,1) 65%, rgba(0,0,0,0.75) 100%)",
                  maskImage:
                    "linear-gradient(to right, rgba(0,0,0,0) 0%, rgba(0,0,0,0.88) 26%, rgba(0,0,0,1) 65%, rgba(0,0,0,0.75) 100%)",
                }}
              >
                <Image
                  src="/images/home-hero.jpg"
                  alt="Estudante resolvendo simulado no QuestãoProva"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ─── BANCAS SUPORTADAS ─── */}
      <section id="bancas" className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-5 shadow-xs">
          <p className="mb-3 text-center font-mono text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Questões oficiais das principais bancas do Brasil
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            {BANCAS.map((banca) => (
              <Link
                key={banca}
                href="/simulados#bancas"
                className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-1.5 text-xs font-extrabold text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-800"
              >
                {banca}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ─── DIFERENCIAIS DO PRODUTO (IMAGEM 3D + 4 CARDS) ─── */}
      <section className="mx-auto max-w-6xl space-y-10 px-4 sm:px-6">
        <div className="text-center">
          <span className="inline-flex items-center justify-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-blue-800">
            <LottieIcon
              animationData={LOTTIE_RADAR_ATIVO}
              className="h-5 w-5 shrink-0"
            />
            Por que estudar aqui
          </span>
          <h2 className="mt-1.5 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
            Tudo o que você precisa para sair do zero à aprovação
          </h2>
        </div>

        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <Reveal className="lg:col-span-5">
            <div
              className="relative aspect-[16/10] w-full overflow-hidden rounded-3xl lg:aspect-[4/3]"
              style={{
                WebkitMaskImage:
                  "linear-gradient(to left, rgba(0,0,0,0) 0%, rgba(0,0,0,0.88) 26%, rgba(0,0,0,1) 65%, rgba(0,0,0,0.75) 100%)",
                maskImage:
                  "linear-gradient(to left, rgba(0,0,0,0) 0%, rgba(0,0,0,0.88) 26%, rgba(0,0,0,1) 65%, rgba(0,0,0,0.75) 100%)",
              }}
            >
              <Image
                src="/images/home-diferenciais.jpg"
                alt="Painel de desempenho e revisão de erros do QuestãoProva"
                fill
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="object-cover"
              />
            </div>
          </Reveal>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
            {DIFERENCIAIS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <Reveal key={item.title} delay={idx * 60}>
                  <div className="h-full rounded-3xl border border-slate-200 bg-white p-5 shadow-xs transition hover:-translate-y-0.5 hover:shadow-md">
                    <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-50 text-blue-800">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="text-sm font-extrabold text-slate-900">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                      {item.description}
                    </p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── COMO FUNCIONA (3 PASSOS + FOTO) ─── */}
      <section className="mx-auto max-w-6xl space-y-10 px-4 sm:px-6">
        <div className="text-center">
          <span className="font-mono text-xs font-bold uppercase tracking-wider text-emerald-700">
            Simples e direto
          </span>
          <h2 className="mt-1.5 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
            Como funciona na prática
          </h2>
        </div>

        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-6">
            {PASSOS.map((passo, idx) => (
              <Reveal key={passo.num} delay={idx * 70}>
                <div className="flex items-start gap-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
                  <span className="font-mono text-2xl font-black text-blue-800/35">
                    {passo.num}
                  </span>
                  <div>
                    <h3 className="text-sm font-extrabold text-slate-900">
                      {passo.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      {passo.desc}
                    </p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal delay={100} className="lg:col-span-6">
            <div
              className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl"
              style={{
                WebkitMaskImage:
                  "linear-gradient(to right, rgba(0,0,0,0) 0%, rgba(0,0,0,0.88) 26%, rgba(0,0,0,1) 65%, rgba(0,0,0,0.75) 100%)",
                maskImage:
                  "linear-gradient(to right, rgba(0,0,0,0) 0%, rgba(0,0,0,0.88) 26%, rgba(0,0,0,1) 65%, rgba(0,0,0,0.75) 100%)",
              }}
            >
              <Image
                src="/images/home-steps.jpg"
                alt="Ambiente de simulado cronometrado no QuestãoProva"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </Reveal>
        </div>
      </section>

      {/* ─── CTA FINAL (CARD DIVIDIDO COM FOTO DE CONQUISTA) ─── */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6">
        <Reveal>
          <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-blue-800 via-blue-800 to-blue-900 text-white shadow-xl shadow-blue-900/20">
            <div className="grid grid-cols-1 items-center lg:grid-cols-12">
              <div className="space-y-4 p-8 text-center sm:p-10 lg:col-span-7 lg:text-left">
                <div className="flex items-center justify-center gap-2.5 lg:justify-start">
                  <LottieIcon
                    animationData={LOTTIE_ESTRELA_PRO}
                    className="h-7 w-7 shrink-0"
                  />
                  <h2 className="text-2xl font-black tracking-tight sm:text-3xl">
                    Pronto para testar seu nível hoje?
                  </h2>
                </div>
                <p className="mx-auto max-w-xl text-xs leading-relaxed text-blue-100 sm:text-sm lg:mx-0">
                  Comece gratuitamente com até 15 questões por dia ou desbloqueie
                  o acesso ilimitado com o Passe Reta Final no Pix ou Plano PRO.
                </p>
                <div className="flex flex-col items-center justify-center gap-3 pt-2 sm:flex-row lg:justify-start">
                  <Link
                    href="/simulados"
                    className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-6 text-xs font-extrabold uppercase tracking-wider text-white shadow-lg shadow-emerald-950/30 transition hover:bg-emerald-400 sm:w-auto"
                  >
                    Fazer Simulado Grátis
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/planos"
                    className="inline-flex h-12 w-full items-center justify-center rounded-xl border border-white/25 bg-white/10 px-6 text-xs font-extrabold uppercase tracking-wider text-white transition hover:bg-white/20 sm:w-auto"
                  >
                    Ver Planos e Preços
                  </Link>
                </div>
              </div>

              <div
                className="relative aspect-[16/10] w-full lg:col-span-5 lg:aspect-auto lg:h-full lg:min-h-[280px]"
                style={{
                  WebkitMaskImage:
                    "linear-gradient(to right, rgba(0,0,0,0) 0%, rgba(0,0,0,0.88) 26%, rgba(0,0,0,1) 65%, rgba(0,0,0,0.75) 100%)",
                  maskImage:
                    "linear-gradient(to right, rgba(0,0,0,0) 0%, rgba(0,0,0,0.88) 26%, rgba(0,0,0,1) 65%, rgba(0,0,0,0.75) 100%)",
                }}
              >
                <Image
                  src="/images/home-cta.jpg"
                  alt="Aprovados comemorando resultado no QuestãoProva"
                  fill
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
