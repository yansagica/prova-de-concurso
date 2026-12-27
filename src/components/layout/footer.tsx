import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { BrandLogo } from "@/components/ui/brand-logo";

const columns = [
  {
    title: "Estudar",
    links: [
      ["Simulados", "/simulados"],
      ["Planos", "/planos"],
      ["Questões inéditas", "/gerador-ia"],
    ],
  },
  {
    title: "Institucional",
    links: [
      ["Sobre o projeto", "/sobre"],
      ["Termos de uso", "/termos-de-uso"],
      ["Privacidade", "/politica-de-privacidade"],
      ["Cookies", "/politica-de-cookies"],
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white print:hidden">
      <div className="mx-auto max-w-[1440px] px-5 py-12 sm:px-8 lg:px-12">
        <div className="grid gap-10 md:grid-cols-[1.4fr_.7fr_.7fr]">
          <div>
            <Link href="/" aria-label="Questão Concurso — página inicial">
              <BrandLogo />
            </Link>
            <p className="mt-5 max-w-md text-sm leading-6 text-slate-600">
              Plataforma independente para treinar com questões de provas já
              aplicadas, gabarito oficial e comentários próprios.
            </p>
            <p className="mt-5 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-extrabold text-emerald-800">
              <ShieldCheck className="h-4 w-4" />
              Sem vínculo com bancas ou órgãos públicos
            </p>
          </div>
          {columns.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <h2 className="text-xs font-extrabold uppercase tracking-[0.14em] text-slate-500">
                {column.title}
              </h2>
              <ul className="mt-4 space-y-3 text-sm font-semibold text-slate-700">
                {column.links.map(([label, href]) => (
                  <li key={href}>
                    <Link href={href} className="transition hover:text-blue-800">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="mt-10 flex flex-col gap-2 border-t border-slate-200 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <span>© 2026 Questão Concurso. Todos os direitos reservados.</span>
          <span>Questões inéditas são identificadas separadamente das oficiais.</span>
        </div>
      </div>
    </footer>
  );
}
