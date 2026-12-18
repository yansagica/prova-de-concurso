import Link from "next/link";
import Image from "next/image";
import { ShieldCheck } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          {/* Marca */}
          <div className="space-y-3 md:col-span-2">
            <Link href="/" className="inline-flex items-center">
              <Image
                src="/images/logo-questaoprova-v2.jpg"
                alt="QuestãoProva"
                width={949}
                height={263}
                className="h-14 w-auto object-contain sm:h-16"
              />
            </Link>
            <p className="max-w-md text-xs leading-relaxed text-slate-500">
              Portal independente de simulados cronometrados com questões de provas
              públicas anteriores e comentários didáticos. Sem burocracia para começar a
              treinar.
            </p>
            <div className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-600">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
              Base de provas oficiais públicas (FGV, Cebraspe, Vunesp, Cesgranrio)
            </div>
          </div>

          {/* Simulados */}
          <div className="space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
              Simulados Populares
            </h3>
            <ul className="space-y-2 text-xs text-slate-600">
              <li>
                <Link
                  href="/simulado/portugues-fgv-nivel-medio-e-superior"
                  className="hover:text-blue-700"
                >
                  Português FGV
                </Link>
              </li>
              <li>
                <Link
                  href="/simulado/direito-constitucional-cebraspe-art-5-e-37"
                  className="hover:text-blue-700"
                >
                  Direito Constitucional Cebraspe
                </Link>
              </li>
              <li>
                <Link
                  href="/simulado/banco-do-brasil-escriturario-conhecimentos-bancarios"
                  className="hover:text-blue-700"
                >
                  Banco do Brasil (Cesgranrio)
                </Link>
              </li>
              <li>
                <Link
                  href="/simulado/inss-tecnico-seguro-social-basicas"
                  className="hover:text-blue-700"
                >
                  Simulado INSS Técnico
                </Link>
              </li>
            </ul>
          </div>

          {/* Institucional (Obrigatório AdSense) */}
          <div className="space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
              Institucional
            </h3>
            <ul className="space-y-2 text-xs text-slate-600">
              <li>
                <Link href="/planos" className="hover:text-blue-700">
                  Planos Free e PRO
                </Link>
              </li>
              <li>
                <Link href="/sobre" className="hover:text-blue-700">
                  Sobre o Projeto
                </Link>
              </li>
              <li>
                <Link href="/politica-de-cookies" className="hover:text-blue-700">
                  Política de Cookies
                </Link>
              </li>
              <li>
                <Link href="/politica-de-privacidade" className="hover:text-blue-700">
                  Política de Privacidade
                </Link>
              </li>
              <li>
                <Link href="/termos-de-uso" className="hover:text-blue-700">
                  Termos de Uso
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-2 border-t border-slate-100 pt-6 text-[11px] text-slate-400 sm:flex-row">
          <span>
            © 2026 QuestãoProva (provadeconcurso.com.br). Protótipo de Layout MVP.
          </span>
          <span>Feito para alta legibilidade no desktop e celular.</span>
        </div>
      </div>
    </footer>
  );
}
