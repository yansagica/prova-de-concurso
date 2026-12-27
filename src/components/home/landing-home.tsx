"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  BookOpenCheck,
  Check,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";

const FEATURES = [
  {
    icon: BookOpenCheck,
    title: "Aquela alternativa que parecia certa? Tem explicação",
    description:
      "No PRO, você entende por que marcou errado, onde a banca escondeu a pegadinha e o que precisava ter percebido antes de responder.",
  },
  {
    icon: RotateCcw,
    title: "Seu erro não some. Ele volta até você dominar",
    description:
      "No PRO, as questões erradas entram na sua revisão automática. Nada de esquecer o erro e perder o mesmo ponto na prova de verdade.",
  },
  {
    icon: BarChart3,
    title: "Pare de estudar tudo. Ataque o que te reprova",
    description:
      "Com pouco tempo para estudar, cada hora conta. No PRO, você vê quais assuntos mais derrubam sua nota e direciona o treino para eles.",
  },
];

const STEPS = [
  ["01", "Enfrente a banca de verdade", "Nada de questão inventada para encher página: treine com prova oficial."],
  ["02", "Sinta a pressão antes da prova", "Cronômetro ligado para você parar de travar quando o tempo aperta."],
  ["03", "Não deixe o erro se repetir", "Confira o gabarito, reconheça seu ponto fraco e volte nele até dominar."],
];

const STATS = [
  ["120+", "questões publicadas"],
  ["Principais bancas", "FGV, Cebraspe, FCC e mais"],
  ["15/dia", "no plano gratuito"],
  ["R$ 19,90", "PRO mensal"],
];

export function LandingHome() {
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
              Para quem estuda e sente que a nota não acompanha
            </span>
            <h1 className="mt-7 text-4xl font-extrabold leading-[0.98] tracking-[-0.05em] sm:text-6xl xl:text-[72px]">
              Você estuda.
              <span className="block text-blue-800">A nota não sobe?</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">
              Talvez o problema não seja falta de esforço. É continuar repetindo
              os mesmos erros sem perceber. Treine com questões oficiais,
              confira o gabarito da banca e descubra onde sua nota está vazando.
            </p>
            <div className="mt-9 grid grid-cols-2 gap-2.5 sm:flex sm:flex-row sm:gap-3">
              <Link
                href="/simulados"
                className="group relative inline-flex h-14 items-center justify-center gap-2.5 whitespace-nowrap overflow-hidden rounded-2xl bg-[linear-gradient(135deg,#00B978_0%,#009E67_55%,#047857_100%)] px-3 text-[13px] min-[420px]:text-sm sm:px-7 sm:text-base xl:px-8 font-extrabold text-white shadow-[0_16px_35px_rgba(0,158,103,0.32),inset_0_1px_0_rgba(255,255,255,0.35)] ring-1 ring-emerald-700/20 transition duration-300 hover:-translate-y-1 hover:shadow-[0_22px_45px_rgba(0,158,103,0.38),inset_0_1px_0_rgba(255,255,255,0.4)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/30 active:translate-y-0"
              >
                <span className="min-[420px]:hidden">Testar grátis</span>
                <span className="hidden min-[420px]:inline">Testar meu nível grátis</span>
                <ArrowRight className="hidden h-5 w-5 shrink-0 transition-transform duration-300 group-hover:translate-x-1 min-[420px]:block" />
              </Link>
              <Link
                href="/planos"
                className="group inline-flex h-14 items-center justify-center gap-2 whitespace-nowrap rounded-2xl border border-blue-200/90 bg-white/85 px-3 text-[13px] min-[420px]:text-sm sm:px-7 sm:text-base xl:px-8 font-extrabold text-[#0B2D63] shadow-[0_10px_30px_rgba(11,45,99,0.10)] backdrop-blur transition duration-300 hover:-translate-y-1 hover:border-blue-300 hover:bg-white hover:shadow-[0_18px_40px_rgba(11,45,99,0.16)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-700/20 active:translate-y-0"
              >
                <span className="min-[420px]:hidden">Parar de errar</span>
                <span className="hidden min-[420px]:inline">Parar de repetir erros</span>
                <ArrowRight className="hidden h-5 w-5 shrink-0 text-emerald-600 transition-transform duration-300 group-hover:translate-x-1 min-[420px]:block" />
              </Link>
            </div>
            <ul className="mt-7 grid grid-cols-1 gap-2 text-sm font-bold text-slate-600 sm:flex sm:flex-wrap sm:gap-x-6 sm:gap-y-2">
              {["15 questões grátis por dia", "Sem cartão para começar", "Gabarito oficial da banca"].map(
                (item) => (
                  <li
                    key={item}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200/80 bg-white/75 px-3.5 py-2 sm:border-0 sm:bg-transparent sm:p-0"
                  >
                    <Check className="h-4 w-4 shrink-0 text-emerald-600" />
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
                alt="Estudante resolvendo simulado no Questão Concurso"
                fill
                priority
                quality={92}
                sizes="(max-width: 1024px) 100vw, 54vw"
                className="object-cover"
              />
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

      <section className="mx-auto max-w-[1440px] px-5 py-10 sm:px-8 lg:px-12 lg:py-14">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.15em] text-emerald-700">
              A dor que ninguém vê no seu boletim
            </p>
            <h2 className="mt-2 max-w-2xl text-3xl font-extrabold leading-[1.05] tracking-[-0.04em] sm:text-4xl">
              Você não perde a vaga por tudo. Perde por poucos pontos.
            </h2>
          </div>
          <p className="max-w-xl text-base leading-7 text-slate-600">
            Um detalhe da banca aqui, um assunto esquecido ali, uma questão que você
            “quase acertou”. No fim, são esses pontos que separam quem entra de
            quem fica na lista de espera.
          </p>
        </div>

        <div className="mt-8 grid items-stretch gap-4 lg:grid-cols-[1.05fr_.95fr]">
          <div className="relative min-h-[240px] lg:min-h-[300px] overflow-hidden rounded-[28px] border border-slate-200 bg-blue-50 shadow-sm">
            <Image
              src="/images/home-diferenciais.jpg"
              alt="Painel de desempenho e revisão de erros do Questão Concurso"
              fill
              quality={92}
              sizes="(max-width: 1024px) 100vw, 52vw"
              className="object-cover"
            />
          </div>
          <div className="grid gap-3">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <article
                  key={feature.title}
                  className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-[0_18px_45px_rgba(11,45,99,0.10)] sm:p-5"
                >
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue-800">
                    <Icon className="h-5 w-5" />
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="text-lg font-extrabold tracking-tight">{feature.title}</h3>
                      <span className="rounded-full bg-[#0B2D63] px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.12em] text-emerald-300">
                        PRO
                      </span>
                    </div>
                    <p className="mt-1 text-sm leading-6 text-slate-600">{feature.description}</p>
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
                Sem tempo sobrando? Melhor ainda.
              </p>
              <h2 className="mt-3 text-4xl font-extrabold leading-[1.05] tracking-[-0.04em] sm:text-5xl">
                15 questões por dia para manter o ritmo, mesmo na rotina apertada.
              </h2>
              <p className="mt-5 max-w-xl text-lg leading-8 text-slate-600">
                Trabalho, casa, cansaço e edital enorme. Você não precisa de
                mais uma planilha para organizar: entra, resolve no cronômetro e
                sai sabendo onde precisa melhorar.
              </p>
              <Link
                href="/simulados"
                className="group mt-7 inline-flex h-13 w-full items-center justify-center gap-2.5 whitespace-nowrap rounded-2xl bg-[linear-gradient(135deg,#123A7A_0%,#0B2D63_60%,#08224D_100%)] px-7 text-sm font-extrabold text-white shadow-[0_16px_35px_rgba(11,45,99,0.28),inset_0_1px_0_rgba(255,255,255,0.22)] ring-1 ring-blue-950/20 transition duration-300 hover:-translate-y-1 hover:shadow-[0_22px_45px_rgba(11,45,99,0.34),inset_0_1px_0_rgba(255,255,255,0.25)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-700/25 active:translate-y-0 sm:mt-8 sm:w-auto"
              >
                Começar meu treino de hoje <ArrowRight className="h-4 w-4 shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </div>
            <div className="relative aspect-[16/9] overflow-hidden rounded-[28px] border border-slate-200 shadow-[0_24px_60px_rgba(11,45,99,0.14)]">
              <Image
                src="/images/home-steps.jpg"
                alt="Ambiente de simulado cronometrado no Questão Concurso"
                fill
                quality={92}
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

      <section className="mx-auto max-w-[1440px] px-5 py-12 sm:px-8 lg:px-12 lg:py-16">
        <div className="relative grid overflow-hidden rounded-[36px] border border-blue-300/20 bg-[radial-gradient(circle_at_12%_0%,rgba(0,201,133,0.28),transparent_34%),linear-gradient(135deg,#0D3674_0%,#0B2D63_52%,#061D42_100%)] text-white shadow-[0_36px_90px_rgba(11,45,99,0.30)] ring-1 ring-white/10 lg:grid-cols-[1.02fr_.98fr]">
          <div aria-hidden="true" className="pointer-events-none absolute -left-24 top-1/2 h-72 w-72 -translate-y-1/2 rounded-full bg-emerald-400/15 blur-3xl" />
          <div className="relative flex flex-col justify-center p-8 sm:p-11 lg:p-13">
            <p className="inline-flex w-fit items-center gap-2 rounded-full border border-emerald-300/25 bg-emerald-400/10 px-3.5 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.14em] text-emerald-200">
              <ShieldCheck className="h-4 w-4" /> Menos que uma taxa de inscrição
            </p>
            <h2 className="mt-4 max-w-xl text-4xl font-extrabold leading-[1.05] tracking-[-0.04em] sm:text-5xl">
              Sua próxima prova não precisa repetir o mesmo resultado.
            </h2>
            <p className="mt-5 max-w-xl text-lg leading-8 text-blue-100">
              Comece grátis e descubra seu nível real. No PRO, treine sem
              limite, entenda cada alternativa e faça seus erros voltarem para
              revisão antes que eles custem sua vaga.
            </p>
            <ul className="mt-7 flex flex-wrap gap-2 text-xs font-extrabold text-blue-50">
              {["15 questões grátis/dia", "Comentário por alternativa", "Revisão automática"].map((item) => (
                <li key={item} className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 backdrop-blur">
                  <Check className="h-3.5 w-3.5 text-emerald-300" /> {item}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-col gap-5 sm:flex-row sm:items-center">
              <Link
                href="/planos"
                className="group relative inline-flex h-14 items-center justify-center gap-2.5 whitespace-nowrap overflow-hidden rounded-2xl bg-[linear-gradient(135deg,#00C985_0%,#00A86B_55%,#047857_100%)] px-3 text-[13px] min-[420px]:text-sm sm:px-7 sm:text-base xl:px-8 font-extrabold text-white shadow-[0_18px_40px_rgba(0,168,107,0.38),inset_0_1px_0_rgba(255,255,255,0.38)] ring-1 ring-emerald-300/40 transition duration-300 hover:-translate-y-1 hover:shadow-[0_24px_50px_rgba(0,168,107,0.45),inset_0_1px_0_rgba(255,255,255,0.45)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-300/40 active:translate-y-0"
              >
                Quero treinar sem limite <ArrowRight className="h-5 w-5 shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
              <p>
                <span className="block text-sm font-bold text-blue-200">a partir de</span>
                <strong className="text-3xl font-extrabold tracking-tight">
                  R$ 19,90<span className="text-base text-blue-200">/mês</span>
                </strong>
              </p>
            </div>
          </div>
          <div className="relative min-h-[320px] lg:min-h-[520px]">
            <Image
              src="/images/home-cta-v2.svg"
              alt="Concurseira comemorando um acerto durante os estudos à noite"
              fill
              unoptimized
              sizes="(max-width: 1024px) 100vw, 44vw"
              className="object-cover object-[68%_center]"
            />
            <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(90deg,rgba(6,29,66,0.72)_0%,rgba(6,29,66,0.18)_34%,transparent_62%),linear-gradient(0deg,rgba(6,29,66,0.45),transparent_45%)]" />
            <div className="absolute bottom-5 left-5 flex items-center gap-3 rounded-2xl border border-white/25 bg-[#061D42]/70 px-4 py-3 shadow-2xl backdrop-blur-md sm:bottom-6 sm:left-6">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-400 text-emerald-950">
                <Check className="h-6 w-6" strokeWidth={3} />
              </span>
              <span>
                <strong className="block text-sm font-extrabold">Erro revisado</strong>
                <span className="block text-xs font-semibold text-blue-100">não volta a custar ponto</span>
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
