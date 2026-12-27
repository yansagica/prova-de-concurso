"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Crown,
  Menu,
  X,
  LogIn,
  LogOut,
  User,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { BrandLogo } from "@/components/ui/brand-logo";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/simulados", label: "Simulados" },
  { href: "/gerador-ia", label: "Questões inéditas" },
  { href: "/planos", label: "Planos" },
  { href: "/sobre", label: "Sobre" },
  { href: "/admin/importar", label: "Admin" },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [usuario, setUsuario] = useState<{
    nome: string | null;
    email: string | null;
    plano: string;
    isPro: boolean;
    isAdmin: boolean;
  } | null>(null);

  useEffect(() => {
    let ativo = true;
    fetch("/api/portal/perfil")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!ativo) return;
        if (data?.user) {
          const plano = data.perfil?.plano ?? "free";
          const isAdmin = Boolean(data.perfil?.is_admin);
          const isPro = Boolean(isAdmin || plano !== "free");
          setUsuario({
            nome: data.perfil?.nome ?? null,
            email: data.user.email ?? null,
            plano,
            isPro,
            isAdmin,
          });
        } else {
          setUsuario(null);
        }
      })
      .catch(() => {});
    return () => {
      ativo = false;
    };
  }, [pathname]);

  async function handleSair() {
    const supabase = createClient();
    await supabase.auth.signOut();
    setUsuario(null);
    router.push("/");
    router.refresh();
  }

  const primeiroNome = usuario?.nome
    ? usuario.nome.split(" ")[0]
    : usuario?.email?.split("@")[0] ?? "Aluno";

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/90 bg-white/95 backdrop-blur-md print:hidden">
      <div className="mx-auto flex h-[72px] max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12">
        {/* Logo */}
        <Link href="/" aria-label="Questão Concurso — página inicial" className="shrink-0">
          <BrandLogo />
        </Link>

        {/* Navegação Desktop */}
        <nav className="hidden items-center gap-7 lg:flex">
          {NAV_LINKS.filter((item) => {
            if (item.href === "/") return !usuario;
            if (item.href === "/gerador-ia") return Boolean(usuario?.isPro);
            if (item.href === "/admin/importar") return Boolean(usuario?.isAdmin);
            return true;
          }).map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href.replace("/#bancas", "/__none"));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative py-2 text-sm font-bold transition-colors after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:rounded-full after:bg-emerald-500 after:transition-opacity ${
                  active
                    ? "text-blue-900 after:opacity-100"
                    : "text-slate-600 after:opacity-0 hover:text-slate-950"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Ações Desktop */}
        <div className="hidden items-center gap-2.5 lg:flex">
          {usuario ? (
            <>
              <Link
                href="/minha-conta"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-800 transition hover:border-blue-300 hover:bg-blue-50/60"
              >
                <User className="h-3.5 w-3.5 text-blue-800" />
                <span className="max-w-28 truncate">{primeiroNome}</span>
                <span
                  className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase ${
                    usuario.isPro
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-slate-200 text-slate-700"
                  }`}
                >
                  {usuario.isPro ? "PRO" : "FREE"}
                </span>
              </Link>
              <button
                type="button"
                onClick={handleSair}
                title="Sair da conta"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </>
          ) : (
            <Link
              href="/login"
              className="inline-flex h-10 items-center gap-1.5 rounded-xl px-3.5 text-sm font-extrabold text-slate-700 transition hover:bg-slate-100 hover:text-slate-950"
            >
              <LogIn className="h-3.5 w-3.5 text-slate-600" />
              Entrar
            </Link>
          )}
          {!usuario?.isPro && (
            <Link
              href="/simulados"
              className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#0B2D63] px-4 text-sm font-extrabold text-white shadow-sm transition hover:bg-blue-800"
            >
              <Crown className="h-4 w-4 text-emerald-300" />
              Começar grátis
            </Link>
          )}
        </div>

        {/* Botão Mobile */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 text-slate-700 lg:hidden"
          aria-label={mobileOpen ? "Fechar menu" : "Abrir menu"}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-5 py-4 lg:hidden">
          <nav className="mx-auto flex max-w-[1440px] flex-col" aria-label="Menu principal">
            {NAV_LINKS.filter((item) => {
              if (item.href === "/") return !usuario;
              if (item.href === "/gerador-ia") return Boolean(usuario?.isPro);
              if (item.href === "/admin/importar") return Boolean(usuario?.isAdmin);
              return true;
            }).map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="flex min-h-12 items-center justify-between border-b border-slate-100 text-sm font-extrabold text-slate-800 last:border-0"
              >
                {item.label}
                <span className="text-slate-300">›</span>
              </Link>
            ))}
            <div className="mt-4 grid grid-cols-2 gap-3">
              <Link
                href={usuario ? "/minha-conta" : "/login"}
                onClick={() => setMobileOpen(false)}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-slate-300 text-sm font-extrabold text-slate-800"
              >
                <LogIn className="h-4 w-4" />
                {usuario ? "Minha conta" : "Entrar"}
              </Link>
              <Link
                href="/simulados"
                onClick={() => setMobileOpen(false)}
                className="inline-flex h-12 items-center justify-center rounded-xl bg-emerald-600 text-sm font-extrabold text-white"
              >
                Começar grátis
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
