import Link from "next/link";
import { Crown, ExternalLink, GraduationCap } from "lucide-react";

interface AdSlotPreviewProps {
  format?: "horizontal" | "sidebar";
  label?: string;
  showUpgradeCta?: boolean;
}

/**
 * Representação visual de onde os blocos oficiais do Google AdSense
 * ficam posicionados no Plano Free — sempre fora da área de clique das alternativas.
 */
export function AdSlotPreview({
  format = "horizontal",
  label = "Bloco Google AdSense (Plano Free)",
  showUpgradeCta = true,
}: AdSlotPreviewProps) {
  if (format === "sidebar") {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-2xs">
        <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-slate-400">
          <span>Publicidade • 300x250</span>
          <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[9px] font-semibold text-slate-500">
            Exemplo
          </span>
        </div>

        {/* Mockup de anúncio 300x250 */}
        <div className="mt-2.5 flex flex-col justify-between rounded-xl bg-gradient-to-br from-slate-900 via-blue-950 to-blue-900 p-4 text-white">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold text-blue-200">
              <GraduationCap className="h-3 w-3" />
              Estratégia &amp; Carreiras
            </div>
            <h4 className="mt-3 text-sm font-extrabold leading-snug">
              Pós-Graduação em Direito Público com 40% OFF
            </h4>
            <p className="mt-1.5 text-xs leading-relaxed text-blue-100/80">
              Aulas 100% online, certificado reconhecido pelo MEC e foco em provas de tribunais.
            </p>
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
            <span className="text-[10px] font-medium text-blue-200/80">
              institutofederal.edu.br
            </span>
            <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-500 px-2.5 py-1 text-[11px] font-bold text-slate-950">
              Saiba mais
              <ExternalLink className="h-3 w-3" />
            </span>
          </div>
        </div>

        <p className="mt-2 text-center text-[10px] text-slate-400">{label}</p>

        {showUpgradeCta && (
          <div className="mt-2 text-center">
            <Link
              href="/planos"
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-700 hover:underline"
            >
              <Crown className="h-3 w-3 text-amber-500" />
              Remover anúncios com o PRO
            </Link>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-2xs sm:px-4 sm:py-3">
      <div className="mb-2 flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-slate-400">
        <span>Publicidade • Banner Horizontal (728x90)</span>
        {showUpgradeCta && (
          <Link
            href="/planos"
            className="inline-flex items-center gap-1 font-sans text-[11px] font-bold normal-case tracking-normal text-blue-700 hover:underline"
          >
            <Crown className="h-3 w-3 text-amber-500" />
            Estudar sem anúncios
          </Link>
        )}
      </div>

      {/* Mockup de banner horizontal */}
      <div className="flex flex-col items-start justify-between gap-3 rounded-xl bg-gradient-to-r from-blue-950 via-blue-900 to-slate-900 px-4 py-3 text-white sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-emerald-400">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded bg-white/15 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-blue-100">
                Anúncio Exemplo
              </span>
              <span className="text-xs font-extrabold sm:text-sm">
                Mentoria Intensiva INSS &amp; Tribunais 2026
              </span>
            </div>
            <p className="mt-0.5 text-[11px] text-blue-100/80">
              Cronograma personalizado, mapas mentais em PDF e simulados semanais comentados.
            </p>
          </div>
        </div>

        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 py-2 text-xs font-bold text-slate-950 shadow-sm">
          Conhecer curso
          <ExternalLink className="h-3.5 w-3.5" />
        </span>
      </div>
    </div>
  );
}
