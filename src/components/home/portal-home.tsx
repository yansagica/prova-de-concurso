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
  Crown,
  BookOpenCheck,
  Lock,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { LottieIcon } from "@/components/ui/lottie-icon";
import {
  LOTTIE_RADAR_ATIVO,
  LOTTIE_CHECK_APROVACAO,
} from "@/data/lottie-animations";
import { Reveal } from "@/components/ui/reveal";
import {
  SIMULADOS_CATALOGO,
  BANCAS_FILTRO,
  DISCIPLINAS_FILTRO,
} from "@/data/mock-simulados";
import { AdSlotPreview } from "@/components/ads/ad-slot-preview";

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
      <section className="relative overflow-hidden border-b border-blue-100 bg-gradient-to-br from-[#EEF4FF] via-[#F5F8FF] to-[#E2ECFF]">
        {/* Aura suave de fundo */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-blue-300/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-1/3 h-72 w-72 rounded-full bg-emerald-200/20 blur-3xl"
        />

        {/* Pontinhos decorativos discretos (canto esquerdo) */}
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute left-6 top-10 hidden h-16 w-16 text-amber-500/40 xl:block"
          viewBox="0 0 64 64"
          fill="currentColor"
        >
          <circle cx="8" cy="12" r="2.5" />
          <circle cx="24" cy="8" r="2.5" />
          <circle cx="40" cy="16" r="2.5" />
          <circle cx="14" cy="28" r="2.5" />
          <circle cx="30" cy="32" r="2.5" />
          <circle cx="46" cy="36" r="2.5" />
          <circle cx="10" cy="46" r="2.5" />
          <circle cx="26" cy="50" r="2.5" />
        </svg>

        <div className="relative mx-auto max-w-6xl px-4 pt-10 pb-8 sm:px-6 lg:pt-12 lg:pb-0">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            {/* Texto e Busca */}
            <Reveal immediate yOffset={10} className="space-y-6 lg:col-span-6 lg:pb-14">
              <div className="inline-flex items-center gap-2 rounded-full border border-blue-200/80 bg-white/85 px-3.5 py-1 text-xs font-bold text-blue-900 shadow-2xs backdrop-blur-xs">
                <LottieIcon animationData={LOTTIE_RADAR_ATIVO} className="h-4 w-4" />
                Sem cadastro para começar • Direto ao ponto
              </div>

              <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl lg:text-[34px] lg:leading-[1.18]">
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
                  10 questões grátis todo dia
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

            {/* Lado Direito: Foto Mesclada ao Fundo + Badges Flutuantes */}
            <Reveal
              immediate
              delay={100}
              yOffset={10}
              className="relative flex items-end justify-center lg:col-span-6 lg:self-end"
            >
              {/* Círculo de halo atrás do estudante */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-4 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-gradient-to-tr from-blue-200/70 via-sky-100/60 to-emerald-100/60 blur-xl sm:h-96 sm:w-96"
              />

              {/* Badge circular azul flutuante (estilo EduLe) */}
              <div className="animate-float-slow absolute left-0 top-4 z-20 hidden flex-col items-center sm:flex lg:-left-4 lg:top-8">
                <div className="flex h-24 w-24 flex-col items-center justify-center rounded-full bg-blue-900 p-2 text-center text-white shadow-xl ring-4 ring-white/80">
                  <span className="font-mono text-lg font-black leading-none">10/dia</span>
                  <span className="mt-1 text-[10px] font-semibold leading-tight text-blue-100">
                    Questões Grátis
                  </span>
                </div>
                {/* Seta curva apontando para o estudante */}
                <svg
                  aria-hidden="true"
                  className="-mt-1 ml-12 h-8 w-12 text-blue-700/70"
                  viewBox="0 0 60 40"
                  fill="none"
                >
                  <path
                    d="M4 6C16 26 36 30 54 22"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <path
                    d="M48 18L55 22L50 28"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>

              {/* Foto mesclada suavemente no fundo do Hero (sem borda/caixa dura) */}
              <div className="relative w-full max-w-[560px]">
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
                    src="/images/estudo-foco.webp"
                    alt="Concurseiro focado estudando com caderno de prova e notebook"
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover object-center scale-[1.03]"
                  />
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ─── SLOT ADSENSE HORIZONTAL ─── */}
      <Reveal delay={40} className="mx-auto max-w-6xl px-4 sm:px-6">
        <AdSlotPreview
          format="horizontal"
          label="Anúncio exibido entre o topo e o catálogo de simulados"
        />
      </Reveal>

      {/* ─── PROVAS OFICIAIS PUBLICADAS NO SUPABASE ─── */}
      {provasPublicadas.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 sm:px-6">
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
      <section id="bancas" className="mx-auto max-w-6xl space-y-6 px-4 sm:px-6">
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

      {/* ─── BANNER INTEGRADO CELULAR / MOBILIDADE (ESTILO EDULE) ─── */}
      <Reveal delay={60}>
      <section className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="relative overflow-hidden rounded-3xl border border-blue-100 bg-gradient-to-r from-[#EEF4FF] via-[#F4F8FF] to-[#E4EEFF]">
          <div className="grid grid-cols-1 items-center lg:grid-cols-12">
            <div className="relative z-10 space-y-4 p-7 sm:p-10 lg:col-span-7">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-blue-800 shadow-2xs">
                Estude em qualquer lugar
              </span>
              <h2 className="text-2xl font-extrabold leading-tight text-slate-900 sm:text-3xl">
                Resolva 10 questões grátis por dia no{" "}
                <span className="text-blue-800">celular ou computador</span>
              </h2>
              <p className="max-w-lg text-sm leading-relaxed text-slate-600">
                No intervalo do trabalho, no transporte ou na biblioteca. Interface leve e
                cronometrada, feita para você ganhar ritmo de prova sem baixar nada.
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-1">
                <Link
                  href={`/simulado/${SIMULADOS_CATALOGO[0].slug}`}
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-900 px-5 py-3 text-xs font-bold uppercase tracking-wider text-white shadow-md shadow-blue-900/15 transition hover:bg-blue-800"
                >
                  Começar Agora Grátis
                  <ArrowRight className="h-4 w-4" />
                </Link>
                {/* Seta decorativa sutil */}
                <svg
                  aria-hidden="true"
                  className="hidden h-7 w-16 text-emerald-600/70 sm:block"
                  viewBox="0 0 80 28"
                  fill="none"
                >
                  <path
                    d="M4 20C28 8 52 8 74 14"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <path
                    d="M67 9L75 14L68 19"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            </div>

            {/* Foto mesclada suavemente na direita do banner */}
            <div className="relative h-64 w-full sm:h-72 lg:col-span-5 lg:h-full lg:min-h-[300px]">
              <div
                className="relative h-full w-full"
                style={{
                  WebkitMaskImage:
                    "linear-gradient(to right, rgba(0,0,0,0) 0%, rgba(0,0,0,0.88) 28%, rgba(0,0,0,1) 65%, rgba(0,0,0,0.3) 100%)",
                  maskImage:
                    "linear-gradient(to right, rgba(0,0,0,0) 0%, rgba(0,0,0,0.88) 28%, rgba(0,0,0,1) 65%, rgba(0,0,0,0.3) 100%)",
                }}
              >
                <Image
                  src="/images/estudo-celular.webp"
                  alt="Estudante resolvendo questões de concurso pelo celular na biblioteca"
                  fill
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover object-center"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
      </Reveal>

      {/* ─── DIFERENCIAL & PREVIEW DO GABARITO COMENTADO (ANTES DO RODAPÉ) ─── */}
      <Reveal delay={60}>
      <section className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xs">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Lado Esquerdo: Proposta de Valor Limpa para o Concurseiro */}
            <div className="flex flex-col justify-center space-y-5 p-7 sm:p-10 lg:col-span-6">
              <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-[28px] sm:leading-[1.2]">
                Entenda cada erro da banca e suba sua nota na próxima prova.
              </h2>

              <p className="text-sm leading-relaxed text-slate-600">
                Comece grátis sem burocracia. Quando quiser acelerar a revisão, desbloqueie
                os comentários detalhados e treine apenas as questões que você errou.
              </p>

              <div className="space-y-3 pt-1">
                <div className="flex items-start gap-3 rounded-2xl border border-slate-100 bg-slate-50/80 p-3.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <div className="text-xs leading-relaxed text-slate-700">
                    <strong className="text-slate-900">Plano Grátis (c/ anúncios):</strong>{" "}
                    10 questões por dia, cronômetro de prova e gabarito oficial (A–E).
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-2xl border border-blue-100 bg-[#EEF4FF]/70 p-3.5">
                  <Crown className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                  <div className="text-xs leading-relaxed text-slate-700">
                    <strong className="text-slate-900">
                      PRO (R$ 119,90/ano ou R$ 19,90/mês):
                    </strong>{" "}
                    Explicação alternativa por alternativa, Caderno de Erros automático e
                    zero anúncios.
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href="/planos"
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-900 px-5 py-3 text-xs font-bold uppercase tracking-wider text-white shadow-sm transition hover:bg-blue-800"
                >
                  Conhecer Planos
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href={`/simulado/${SIMULADOS_CATALOGO[0].slug}`}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-xs font-bold uppercase tracking-wider text-slate-700 transition hover:bg-slate-50"
                >
                  Testar Grátis
                </Link>
              </div>
            </div>

            {/* Lado Direito: Preview Realista da Correção PRO + Imagem Mesclada */}
            <div className="relative flex flex-col justify-center gap-4 border-t border-slate-100 bg-gradient-to-br from-[#F4F8FF] via-[#EEF4FF] to-[#E3ECFF] p-6 sm:p-10 lg:col-span-6 lg:border-l lg:border-t-0">
              {/* Mini painel de desempenho com foto suave integrada */}
              <div className="relative overflow-hidden rounded-2xl border border-white/80 bg-white/95 p-4 shadow-sm">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 right-0 w-40 opacity-35"
                  style={{
                    WebkitMaskImage:
                      "linear-gradient(to left, rgba(0,0,0,1) 20%, rgba(0,0,0,0) 100%)",
                    maskImage:
                      "linear-gradient(to left, rgba(0,0,0,1) 20%, rgba(0,0,0,0) 100%)",
                  }}
                >
                  <Image
                    src="/images/gabarito-mesa.webp"
                    alt=""
                    fill
                    sizes="160px"
                    className="object-cover"
                  />
                </div>
                <div className="relative z-10 flex items-center gap-3.5 pr-20">
                  <LottieIcon
                    animationData={LOTTIE_CHECK_APROVACAO}
                    className="h-10 w-10 shrink-0"
                  />
                  <div className="flex-1 space-y-1.5">
                    <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-blue-800">
                      Raio-X Pós-Simulado
                    </span>
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl font-black text-slate-900">75%</span>
                      <span className="text-xs font-semibold text-emerald-700">
                        em Português FGV
                      </span>
                    </div>
                    <div className="h-2 w-full max-w-xs overflow-hidden rounded-full bg-slate-100">
                      <div className="h-full w-3/4 rounded-full bg-emerald-500" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Card de Comentário Bloqueado */}
              <div className="rounded-2xl border border-white/80 bg-white p-5 shadow-md">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md bg-rose-100 px-2.5 py-0.5 text-[11px] font-bold text-rose-700">
                    Você marcou B • Gabarito: D
                  </span>
                  <span className="font-mono text-[11px] font-semibold text-slate-400">
                    FGV • 2025
                  </span>
                </div>
                <p className="mt-3 text-xs font-bold text-slate-800">
                  Comentário do Professor (Alternativa por Alternativa):
                </p>
                <div className="relative mt-2 overflow-hidden rounded-xl border border-slate-100 bg-slate-50 p-3.5">
                  <p className="select-none text-xs leading-relaxed text-slate-500 blur-[3.5px]">
                    O verbo haver no sentido de existir é impessoal e deve permanecer na
                    terceira pessoa do singular mesmo em locuções verbais. Na alternativa B,
                    o erro clássico da banca está na concordância...
                  </p>
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/75 p-3 text-center backdrop-blur-[1px]">
                    <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-900">
                      <Lock className="h-4 w-4 text-amber-600" />
                      Desbloquear comentário + Caderno de Erros
                    </div>
                    <Link
                      href="/planos"
                      className="mt-2 rounded-lg bg-amber-500 px-3.5 py-1.5 text-[11px] font-bold text-white shadow-xs transition hover:bg-amber-600"
                    >
                      Liberar a partir de R$ 9,99/mês (anual)
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      </Reveal>
    </div>
  );
}
