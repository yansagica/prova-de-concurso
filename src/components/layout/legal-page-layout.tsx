import Link from "next/link";
import { ShieldCheck, FileText, Cookie, ArrowLeft } from "lucide-react";

interface LegalSection {
  title: string;
  content: React.ReactNode;
}

interface LegalPageLayoutProps {
  badge: string;
  title: string;
  subtitle: string;
  updatedAt: string;
  activeTab: "cookies" | "privacidade" | "termos";
  sections: LegalSection[];
}

const LEGAL_TABS = [
  {
    id: "cookies" as const,
    href: "/politica-de-cookies",
    label: "Política de Cookies",
    icon: Cookie,
  },
  {
    id: "privacidade" as const,
    href: "/politica-de-privacidade",
    label: "Política de Privacidade",
    icon: ShieldCheck,
  },
  {
    id: "termos" as const,
    href: "/termos-de-uso",
    label: "Termos de Uso",
    icon: FileText,
  },
];

export function LegalPageLayout({
  badge,
  title,
  subtitle,
  updatedAt,
  activeTab,
  sections,
}: LegalPageLayoutProps) {
  return (
    <div className="pb-16">
      {/* Header azul-gelo alinhado ao portal */}
      <section className="border-b border-blue-100 bg-gradient-to-br from-[#EEF4FF] via-[#F5F8FF] to-[#E2ECFF] px-4 py-10 sm:px-6 sm:py-12">
        <div className="mx-auto max-w-4xl space-y-4">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 transition hover:text-blue-800"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Voltar ao início
          </Link>

          <div className="space-y-2">
            <span className="inline-block rounded-full border border-blue-200 bg-white/85 px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-blue-900">
              {badge}
            </span>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              {title}
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-slate-600">
              {subtitle}
            </p>
            <p className="font-mono text-[11px] font-medium text-slate-500">
              Última atualização: {updatedAt}
            </p>
          </div>

          {/* Navegação rápida entre os documentos */}
          <div className="flex flex-wrap gap-2 pt-2">
            {LEGAL_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = tab.id === activeTab;
              return (
                <Link
                  key={tab.id}
                  href={tab.href}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                    isActive
                      ? "bg-blue-900 text-white shadow-xs"
                      : "border border-blue-200/80 bg-white/80 text-slate-700 hover:bg-white"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {tab.label}
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Corpo do documento */}
      <section className="mx-auto mt-8 max-w-4xl px-4 sm:px-6">
        <div className="animate-fade-up-smooth divide-y divide-slate-100 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-10">
          {sections.map((sec, idx) => (
            <article key={sec.title} className={idx === 0 ? "pb-6" : "py-6 last:pb-0"}>
              <h2 className="text-base font-extrabold text-slate-900 sm:text-lg">
                {idx + 1}. {sec.title}
              </h2>
              <div className="mt-2.5 space-y-2.5 text-sm leading-relaxed text-slate-600">
                {sec.content}
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
