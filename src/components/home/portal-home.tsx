"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Search,
  Clock,
  CheckCircle2,
  ArrowRight,
  Users,
  ShieldCheck,
  BookOpenCheck,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Reveal } from "@/components/ui/reveal";
import {
  SIMULADOS_CATALOGO,
  BANCAS_FILTRO,
  DISCIPLINAS_FILTRO,
} from "@/data/mock-simulados";

export function PortalHome() {
  const [busca, setBusca] = useState("");
  const [bancaSelecionada, setBancaSelecionada] = useState<string>("Todas");
  const [disciplinaSelecionada, setDisciplinaSelecionada] =
    useState<string>("Todas");
  const [provasPublicadas, setProvasPublicadas] = useState<
    Array<{
      id: string;
      titulo: string;
      ano: number;
      banca_sigla: string;
      total_questoes_extraidas: number;
    }>
  >([]);
  const [totalQuestoesAtivas, setTotalQuestoesAtivas] = useState<number>(0);

  useEffect(() => {
    fetch("/api/portal/catalogo")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.provasPublicadas) {
          setProvasPublicadas(data.provasPublicadas);
        }
        if (typeof data?.totalQuestoesAtivas === "number") {
          setTotalQuestoesAtivas(data.totalQuestoesAtivas);
        }
      })
      .catch(() => {
        // Mantém fallback estático se offline
      });
  }, []);
  const bancasCarouselRef = useRef<HTMLDivElement>(null);
  const simuladosCarouselRef = useRef<HTMLDivElement>(null);

  const scrollContainer = (
    ref: React.RefObject<HTMLDivElement | null>,
    direction: "left" | "right",
    step: number
  ) => {
    if (!ref.current) return;
    ref.current.scrollBy({
      left: direction === "left" ? -step : step,
      behavior: "smooth",
    });
  };

  const simuladosFiltrados = useMemo(() => {
    const q = busca.trim().toLowerCase();
    return SIMULADOS_CATALOGO.filter((sim) => {
      const matchBanca =
        bancaSelecionada === "Todas" || sim.banca === bancaSelecionada;
      const matchDisc =
        disciplinaSelecionada === "Todas" ||
        sim.disciplinaPrincipal === disciplinaSelecionada;
      const matchBusca =
        !q ||
        sim.titulo.toLowerCase().includes(q) ||
        sim.banca.toLowerCase().includes(q) ||
        sim.orgao.toLowerCase().includes(q) ||
        sim.cargo.toLowerCase().includes(q) ||
        sim.disciplinaPrincipal.toLowerCase().includes(q);
      return matchBanca && matchDisc && matchBusca;
    });
  }, [busca, bancaSelecionada, disciplinaSelecionada]);

  return (
    <div className="space-y-12 pb-16">
      {/* ─── HERO INTEGRADO (ESTILO EDITORIAL COM PALETA AZUL/ESMERALDA) ─── */}
      <section className="border-b border-slate-200 bg-[linear-gradient(135deg,#EEF4FF_0%,#FFFFFF_58%,#ECFDF5_100%)]">

        <div className="relative mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="grid items-center gap-10 lg:grid-cols-[1fr_.92fr]">
            {/* Texto e Busca */}
            <Reveal immediate yOffset={10} className="space-y-6 py-12 lg:py-16">
              <div className="inline-flex items-center gap-2 rounded-full border border-blue-200/80 bg-white/85 px-3.5 py-1 text-xs font-bold text-blue-900 shadow-2xs backdrop-blur-xs">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                Catálogo de simulados
              </div>

              <h1 className="text-4xl font-extrabold leading-[1.05] tracking-[-0.045em] text-slate-950 sm:text-5xl">
                Simulados de concursos com{" "}
                <span className="relative inline-block text-blue-800">
                  gabarito comentado
                  {/* Traço curvo editorial embaixo do destaque */}
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 260 14"
                    fill="none"
                    className="absolute -bottom-1.5 left-0 h-2.5 w-full text-emerald-500"
                    preserveAspectRatio="none"
                  >
                    <path
                      d="M3 10.5C68 3.5 178 1.5 257 8.5"
                      stroke="currentColor"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>{" "}
                na hora.
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-slate-600">
                Escolha sua banca ou concurso abaixo, treine no{" "}
                <strong className="font-semibold text-slate-800">Modo Prova</strong>{" "}
                cronometrado grátis e descubra exatamente onde você está errando.
              </p>

              {/* Barra de Busca */}
              <div className="flex flex-col gap-2.5 sm:flex-row">
                <div className="relative flex-1">
                  <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={busca}
                    onChange={(e) => setBusca(e.target.value)}
                    placeholder="Buscar por cargo, banca ou matéria (ex: INSS, FGV, BB)..."
                    className="h-12 w-full rounded-xl border border-blue-200/80 bg-white pl-10 pr-4 text-sm text-slate-900 shadow-xs placeholder:text-slate-400 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/15"
                  />
                </div>
                <Link
                  href={`/simulado/${SIMULADOS_CATALOGO[0].slug}`}
                  className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-900 px-5 text-sm font-bold text-white shadow-md shadow-blue-900/20 transition hover:bg-blue-800"
                >
                  Simulado Rápido
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              {/* Trust bullets */}
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-1 text-xs font-medium text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  15 questões grátis todo dia
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-blue-700" />
                  Cronômetro real de prova
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-blue-700" />
                  Provas oficiais públicas
                </span>
              </div>
            </Reveal>
            <div className="relative aspect-[16/10] overflow-hidden rounded-3xl border border-white shadow-[0_24px_60px_rgba(11,45,99,0.16)]">
              <Image
                src="/images/hero-estudante.jpg"
                alt="Concurseira focada resolvendo simulado com caneta azul e notebook"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 46vw"
                className="object-cover object-center"
              />
            </div>
          </div>
        </div>
      </section>


      {/* ─── PROVAS OFICIAIS PUBLICADAS NO SUPABASE ─── */}
      {provasPublicadas.length > 0 && (
        <section className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                Banco Oficial Ativo • {totalQuestoesAtivas} questão(ões) publicadas
              </span>
              <h2 className="text-xl font-extrabold tracking-tight text-slate-900">
                Provas Oficiais Recém-Publicadas
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {provasPublicadas.map((prova) => (
              <Link
                key={prova.id}
                href={`/simulado/praticar?prova=${prova.id}`}
                className="group flex flex-col justify-between rounded-2xl border border-emerald-200/80 bg-white p-5 shadow-2xs transition hover:-translate-y-0.5 hover:border-emerald-400 hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-lg bg-blue-900 px-2.5 py-0.5 font-mono text-[11px] font-bold text-white">
                      {prova.banca_sigla}
                    </span>
                    <span className="font-mono text-xs font-semibold text-slate-500">
                      {prova.ano} • {prova.total_questoes_extraidas} questões
                    </span>
                  </div>
                  <h3 className="mt-3 text-sm font-extrabold text-slate-900 group-hover:text-blue-900">
                    {prova.titulo}
                  </h3>
                </div>
                <div className="mt-4 flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                  Resolver Prova Oficial
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* ─── CARROSSEL DE BANCAS + CATÁLOGO DE SIMULADOS ─── */}
      <Reveal delay={60}>
      <section id="bancas" className="mx-auto max-w-[1440px] space-y-6 px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
              Simulados Prontos por{" "}
              <span className="relative inline-block text-blue-800">
                Banca e Cargo
                <svg
                  aria-hidden="true"
                  viewBox="0 0 180 12"
                  fill="none"
                  className="absolute -bottom-1.5 left-0 h-2.5 w-full text-emerald-500"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M2 9C52 3 128 2 178 7.5"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              Escolha a banca organizadora no carrossel e comece a resolver na hora.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="font-mono text-xs font-semibold text-slate-500">
              {simuladosFiltrados.length} simulado(s)
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => scrollContainer(simuladosCarouselRef, "left", 380)}
                aria-label="Simulados anteriores"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-2xs transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-900"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollContainer(simuladosCarouselRef, "right", 380)}
                aria-label="Próximos simulados"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-2xs transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-900"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Carrossel Horizontal de Bancas (Estilo EduLe) + Filtro de Matéria */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 rounded-2xl border border-blue-100 bg-[#EEF4FF]/80 p-2.5 sm:p-3">
            <button
              type="button"
              onClick={() => scrollContainer(bancasCarouselRef, "left", 240)}
              aria-label="Rolar bancas para a esquerda"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-blue-100 bg-white text-slate-600 shadow-2xs transition hover:border-blue-300 hover:text-blue-900"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <div
              ref={bancasCarouselRef}
              className="no-scrollbar flex flex-1 items-center gap-2 overflow-x-auto scroll-smooth py-0.5"
            >
              {BANCAS_FILTRO.map((banca) => (
                <button
                  key={banca}
                  type="button"
                  onClick={() => setBancaSelecionada(banca)}
                  className={`shrink-0 rounded-xl px-4 py-2 text-xs font-bold transition ${
                    bancaSelecionada === banca
                      ? "border border-blue-700 bg-white text-blue-900 shadow-xs"
                      : "border border-transparent bg-white/70 text-slate-600 hover:bg-white hover:text-slate-900"
                  }`}
                >
                  {banca === "Todas" ? "Todas as Bancas" : banca}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => scrollContainer(bancasCarouselRef, "right", 240)}
              aria-label="Rolar bancas para a direita"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-blue-100 bg-white text-slate-600 shadow-2xs transition hover:border-blue-300 hover:text-blue-900"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
            <span className="shrink-0 text-xs font-bold uppercase tracking-wider text-slate-500">
              Matéria:
            </span>
            {DISCIPLINAS_FILTRO.map((disc) => (
              <button
                key={disc}
                type="button"
                onClick={() => setDisciplinaSelecionada(disc)}
                className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  disciplinaSelecionada === disc
                    ? "border border-blue-700 bg-blue-50 text-blue-900"
                    : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
                }`}
              >
                {disc}
              </button>
            ))}
          </div>
        </div>

        {/* Carrossel de Cards de Simulados */}
        {simuladosFiltrados.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
            <p className="text-sm font-semibold text-slate-700">
              Nenhum simulado encontrado com esses filtros.
            </p>
            <button
              type="button"
              onClick={() => {
                setBusca("");
                setBancaSelecionada("Todas");
                setDisciplinaSelecionada("Todas");
              }}
              className="mt-3 text-xs font-bold text-blue-700 hover:underline"
            >
              Limpar filtros
            </button>
          </div>
        ) : (
          <div
            ref={simuladosCarouselRef}
            className="no-scrollbar flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth pb-2"
          >
            {simuladosFiltrados.map((sim) => (
              <article
                key={sim.slug}
                className="group flex w-[86%] shrink-0 snap-start flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md sm:w-[calc(50%-10px)] lg:w-[calc(33.333%-14px)]"
              >
                <div className="space-y-3">
                  {/* Tags */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-md bg-blue-900 px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase text-white">
                      {sim.banca}
                    </span>
                    <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                      Nível {sim.nivel}
                    </span>
                  </div>

                  {/* Título */}
                  <div>
                    <h3 className="text-base font-extrabold leading-snug text-slate-900 group-hover:text-blue-800">
                      {sim.titulo}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                      {sim.subtitulo}
                    </p>
                  </div>

                  {/* Metadados */}
                  <div className="flex flex-wrap items-center gap-3 border-t border-slate-100 pt-3 text-[11px] font-medium text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <BookOpenCheck className="h-3.5 w-3.5 text-blue-700" />
                      {sim.questoes.length} questões demo ({sim.totalQuestoes} no real)
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-slate-400" />
                      {sim.tempoMinutos} min
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Users className="h-3.5 w-3.5 text-slate-400" />
                      {sim.realizacoes.toLocaleString("pt-BR")} treinos
                    </span>
                  </div>
                </div>

                <Link
                  href={`/simulado/${sim.slug}`}
                  className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold uppercase tracking-wide text-white transition group-hover:bg-blue-800"
                >
                  Fazer Simulado Agora
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </article>
            ))}
          </div>
        )}
      </section>
      </Reveal>

      <section className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="relative grid items-center gap-8 overflow-hidden rounded-[32px] border border-blue-300/20 bg-[radial-gradient(circle_at_10%_0%,rgba(0,201,133,0.26),transparent_36%),linear-gradient(135deg,#0D3674_0%,#0B2D63_55%,#061D42_100%)] p-7 text-white shadow-[0_30px_80px_rgba(11,45,99,0.28)] ring-1 ring-white/10 sm:p-10 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="relative">
            <p className="inline-flex w-fit items-center gap-2 rounded-full border border-emerald-300/25 bg-emerald-400/10 px-3.5 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.14em] text-emerald-200">
              <ShieldCheck className="h-4 w-4" /> Menos que uma taxa de inscrição
            </p>
            <h2 className="mt-4 max-w-xl text-4xl font-extrabold leading-[1.05] tracking-[-0.04em] sm:text-5xl">
              15 questões por dia mantêm o ritmo. O PRO acelera sua evolução.
            </h2>
            <p className="mt-5 max-w-xl text-lg leading-8 text-blue-100">
              Continue grátis pelo tempo que quiser. Quando o limite diário
              começar a travar seu treino, o PRO libera questões ilimitadas,
              explica cada alternativa e faz seus erros voltarem para revisão
              antes que custem sua vaga.
            </p>
            <ul className="mt-7 flex flex-wrap gap-2 text-xs font-extrabold text-blue-50">
              {["Questões ilimitadas", "Comentário por alternativa", "Revisão automática dos erros", "Desempenho por assunto"].map((item) => (
                <li key={item} className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 backdrop-blur">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-300" /> {item}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-col gap-5 sm:flex-row sm:items-center">
              <Link href="/planos" className="group inline-flex h-14 items-center justify-center gap-2.5 whitespace-nowrap rounded-2xl bg-[linear-gradient(135deg,#00C985_0%,#00A86B_55%,#047857_100%)] px-7 text-base font-extrabold text-white shadow-[0_18px_40px_rgba(0,168,107,0.38),inset_0_1px_0_rgba(255,255,255,0.38)] ring-1 ring-emerald-300/40 transition duration-300 hover:-translate-y-1 hover:shadow-[0_24px_50px_rgba(0,168,107,0.45)]">
                Quero treinar sem limite <ArrowRight className="h-5 w-5 shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
              <p>
                <span className="block text-sm font-bold text-blue-200">a partir de</span>
                <strong className="text-3xl font-extrabold tracking-tight">
                  R$ 19,90<span className="text-base text-blue-200">/mês</span>
                </strong>
              </p>
            </div>
            <p className="mt-5 text-sm font-semibold text-blue-200">
              Sem fidelidade no mensal. Cancele quando quiser e continue no gratuito.
            </p>
          </div>
          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-3xl border border-white/20 shadow-2xl">
            <Image
              src="/images/simulados-cta-v2.svg"
              alt="Concurseiro fazendo simulado cronometrado no notebook"
              fill
              unoptimized
              sizes="(max-width: 1024px) 100vw, 680px"
              className="object-cover object-[68%_center]"
            />
            <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(90deg,rgba(6,29,66,0.45),transparent_55%),linear-gradient(0deg,rgba(6,29,66,0.42),transparent_48%)]" />
            <div className="absolute bottom-4 left-4 flex items-center gap-2.5 rounded-2xl border border-white/25 bg-[#061D42]/70 px-3.5 py-2.5 shadow-xl backdrop-blur-md">
              <Clock className="h-5 w-5 text-emerald-300" />
              <span className="text-xs font-extrabold">Modo Prova <span className="block font-semibold text-blue-100">cronômetro ligado</span></span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
