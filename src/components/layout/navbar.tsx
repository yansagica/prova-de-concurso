"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Crown,
  Menu,
  X,
  LogIn,
  LogOut,
  User,
  BookOpen,
  UploadCloud,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/simulados", label: "Simulados" },
  { href: "/gerador-ia", label: "Gerador IA (PRO)" },
  { href: "/planos", label: "Planos PRO" },
  { href: "/admin/importar", label: "Importar Prova (Admin)" },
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
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        {/* Logo */}
        <Link href="/" className="flex items-center group">
          <Image
            src="/images/logo-questaoprova-v2.jpg"
            alt="QuestãoProva"
            width={400}
            height={110}
            priority
            className="h-14 w-auto object-contain transition-opacity group-hover:opacity-85 sm:h-16"
          />
        </Link>

        {/* Navegação Desktop */}
        <nav className="hidden items-center gap-6 md:flex">
          {NAV_LINKS.filter((item) => {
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
                className={`text-sm font-medium transition-colors ${
                  active
                    ? "font-semibold text-blue-800"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Ações Desktop */}
        <div className="hidden items-center gap-2.5 md:flex">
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
                      ? "bg-amber-100 text-amber-900"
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
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 transition hover:border-slate-400 hover:bg-slate-50"
            >
              <LogIn className="h-3.5 w-3.5 text-slate-600" />
              Entrar
            </Link>
          )}
          {!usuario?.isPro && (
            <Link
              href="/planos"
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-900 px-4 py-2 text-xs font-bold uppercase tracking-wide text-white shadow-sm transition hover:bg-blue-800"
            >
              <Crown className="h-3.5 w-3.5 text-amber-300" />
              Seja PRO
            </Link>
          )}
        </div>

        {/* Botão Mobile */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-700 md:hidden"
          aria-label="Abrir menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Menu Mobile */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
            >
              <BookOpen className="h-4 w-4 text-blue-700" />
              Simulados Prontos
            </Link>
            <Link
              href="/planos"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
            >
              <Crown className="h-4 w-4 text-amber-600" />
              Planos e Passe Reta Final
            </Link>
            {usuario?.isAdmin && (
              <Link
                href="/admin/importar"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
              >
                <UploadCloud className="h-4 w-4 text-slate-600" />
                Importar Prova PDF (Admin)
              </Link>
            )}
            <Link
              href="/login"
              onClick={() => setMobileOpen(false)}
              className="mt-1 flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-bold text-slate-800 hover:bg-slate-50"
            >
              <LogIn className="h-4 w-4 text-blue-800" />
              Entrar / Criar Conta
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
