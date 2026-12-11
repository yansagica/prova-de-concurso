import Link from "next/link";
import { Megaphone, Crown } from "lucide-react";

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
      <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-100/80 p-4 text-center">
        <div className="flex items-center justify-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">
          <Megaphone className="h-3 w-3" />
          Publicidade • 300x250
        </div>
        <div className="mt-3 flex h-52 flex-col items-center justify-center rounded-xl border border-slate-200/80 bg-white/80 p-4">
          <p className="text-xs font-semibold text-slate-500">{label}</p>
          <p className="mt-1 text-[11px] text-slate-400">
            Exibido para visitantes gratuitos. Anúncios de educação/cursinhos costumam ter
            alto CPC.
          </p>
        </div>
        {showUpgradeCta && (
          <Link
            href="/planos"
            className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-blue-700 hover:underline"
          >
            <Crown className="h-3 w-3 text-amber-500" />
            Remover anúncios com o PRO
          </Link>
        )}
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-100/70 px-4 py-3 text-center">
      <div className="flex flex-col items-center justify-between gap-2 sm:flex-row">
        <div className="flex items-center gap-2 text-left">
          <span className="inline-flex items-center gap-1 rounded bg-slate-200/80 px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-slate-500">
            <Megaphone className="h-3 w-3" />
            AdSense
          </span>
          <span className="text-xs font-medium text-slate-500">
            {label} — espaço reservado de banner horizontal (728x90 / responsivo)
          </span>
        </div>
        {showUpgradeCta && (
          <Link
            href="/planos"
            className="inline-flex shrink-0 items-center gap-1 text-[11px] font-bold text-blue-700 hover:underline"
          >
            <Crown className="h-3 w-3 text-amber-500" />
            Estudar sem anúncios
          </Link>
        )}
      </div>
    </div>
  );
}
