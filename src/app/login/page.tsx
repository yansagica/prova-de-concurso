"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  Loader2,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const [aba, setAba] = useState<"login" | "cadastro">("login");
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [erroAuth, setErroAuth] = useState<string | null>(null);
  const [avisoDemo, setAvisoDemo] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErroAuth(null);
    setAvisoDemo(null);
    setCarregando(true);

    try {
      const supabase = createClient();

      if (aba === "login") {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password: senha,
        });
        if (error) {
          throw new Error(
            error.message === "Invalid login credentials"
              ? "E-mail ou senha incorretos."
              : error.message
          );
        }
        router.push("/");
        router.refresh();
      } else {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password: senha,
          options: {
            data: {
              full_name: nome.trim(),
            },
          },
        });
        if (error) throw error;

        if (data.session) {
          router.push("/");
          router.refresh();
        } else {
          setAvisoDemo(
            "Conta criada! Verifique seu e-mail para confirmar o cadastro ou faça login."
          );
        }
      }
    } catch (err) {
      setErroAuth(
        err instanceof Error ? err.message : "Erro ao autenticar."
      );
    } finally {
      setCarregando(false);
    }
  };

  return (
    <div className="overflow-x-clip bg-gradient-to-b from-[#EEF4FF]/80 via-slate-50 to-slate-50 px-3 py-5 sm:px-6 sm:py-12">
      <div className="animate-page-turn relative mx-auto grid max-w-4xl grid-cols-1 overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-xl sm:rounded-3xl lg:grid-cols-12">
        {/* Sombra de dobra da página (dissipa durante o giro) */}
        <div
          aria-hidden="true"
          className="animate-page-shade pointer-events-none absolute inset-0 z-30 bg-gradient-to-r from-slate-900/45 via-slate-900/10 to-transparent"
        />

        {/* Coluna Esquerda Compacta: Foto com Transição Nítida para Navy Sólido */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-blue-950 lg:col-span-5 lg:flex">
          {/* Foto no topo com scrim limpo na base */}
          <div className="relative h-80 w-full shrink-0">
            <Image
              src="/images/login-estudante.webp"
              alt="Estudante se preparando para concurso público no notebook"
              fill
              priority
              sizes="(max-width: 1024px) 0vw, 38vw"
              className="object-cover object-top"
            />
            <div
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-blue-950 via-blue-950/75 to-transparent"
            />
          </div>

          <div className="relative z-10 flex-1 space-y-2.5 bg-blue-950 px-7 pb-7 pt-2 text-white">
            <span className="inline-block rounded-full border border-emerald-400/40 bg-emerald-500/20 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-emerald-300">
              Área do Concurseiro
            </span>
            <h1 className="text-xl font-extrabold leading-snug text-white">
              Salve seus simulados e acompanhe cada evolução.
            </h1>
            <p className="text-xs leading-relaxed text-blue-100/90">
              Histórico de notas, Caderno de Erros e acesso PRO em qualquer dispositivo.
            </p>
            <div className="flex items-center gap-1.5 pt-2 text-[11px] font-medium text-blue-200">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
              <span>Simulados grátis não exigem login.</span>
            </div>
          </div>
        </div>

        {/* Coluna Direita: Formulário Compacto */}
        <div className="p-5 sm:p-8 lg:col-span-7">
          {/* Logo + Tabs responsivos */}
          <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-center sm:justify-between">
            <Image
              src="/images/logo-questaoprova.jpg"
              alt="QuestãoProva"
              width={949}
              height={263}
              className="h-10 w-auto object-contain sm:h-14"
            />

            <div className="grid w-full grid-cols-2 rounded-xl border border-slate-200 bg-slate-100 p-1 sm:inline-flex sm:w-auto">
              <button
                type="button"
                onClick={() => {
                  setAba("login");
                  setAvisoDemo(null);
                }}
                className={`rounded-lg px-3 py-1.5 text-[11px] font-bold transition ${
                  aba === "login"
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                Entrar
              </button>
              <button
                type="button"
                onClick={() => {
                  setAba("cadastro");
                  setAvisoDemo(null);
                }}
                className={`rounded-lg px-3 py-1.5 text-[11px] font-bold transition ${
                  aba === "cadastro"
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                Criar conta
              </button>
            </div>
          </div>

          <div key={aba} className="animate-page-flip-soft">
          <div className="mt-5">
            <h2 className="text-lg font-extrabold text-slate-900">
              {aba === "login" ? "Acesse sua conta" : "Crie sua conta grátis"}
            </h2>
          </div>

          {/* Botão Google */}
          <button
            type="button"
            onClick={() =>
              setAvisoDemo(
                "Protótipo UI: botão 'Continuar com Google' pronto para conectar ao OAuth."
              )
            }
            className="mt-4 flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-700 shadow-2xs transition hover:bg-slate-50"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
              />
            </svg>
            Continuar com Google
          </button>

          <div className="my-4 flex items-center gap-3">
            <div className="h-px flex-1 bg-slate-200" />
            <span className="text-[10px] font-semibold uppercase text-slate-400">
              ou com e-mail
            </span>
            <div className="h-px flex-1 bg-slate-200" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            {aba === "cadastro" && (
              <div>
                <label className="block text-[11px] font-bold text-slate-700">
                  Nome completo
                </label>
                <div className="relative mt-1">
                  <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    required
                    value={nome}
                    onChange={(e) => setNome(e.target.value)}
                    placeholder="Seu nome"
                    className="h-10 w-full rounded-xl border border-slate-300 bg-slate-50 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-700/15"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-[11px] font-bold text-slate-700">E-mail</label>
              <div className="relative mt-1">
                <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="voce@exemplo.com"
                  className="h-10 w-full rounded-xl border border-slate-300 bg-slate-50 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-700/15"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="block text-[11px] font-bold text-slate-700">Senha</label>
                {aba === "login" && (
                  <button
                    type="button"
                    onClick={() =>
                      setAvisoDemo(
                        "Protótipo UI: recuperação de senha será conectada ao Supabase Auth."
                      )
                    }
                    className="text-[11px] font-semibold text-blue-700 hover:underline"
                  >
                    Esqueci minha senha
                  </button>
                )}
              </div>
              <div className="relative mt-1">
                <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type={mostrarSenha ? "text" : "password"}
                  required
                  minLength={6}
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  placeholder="Mínimo 6 caracteres"
                  className="h-10 w-full rounded-xl border border-slate-300 bg-slate-50 pl-9 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-700/15"
                />
                <button
                  type="button"
                  onClick={() => setMostrarSenha((v) => !v)}
                  aria-label="Mostrar ou ocultar senha"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {mostrarSenha ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {erroAuth && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] font-medium text-rose-800">
                {erroAuth}
              </div>
            )}

            {avisoDemo && (
              <div className="rounded-xl border border-blue-200 bg-blue-50 px-3 py-2 text-[11px] font-medium text-blue-900">
                {avisoDemo}
              </div>
            )}

            <button
              type="submit"
              disabled={carregando}
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-blue-900 text-xs font-bold uppercase tracking-wider text-white shadow-sm transition hover:bg-blue-800 disabled:opacity-60"
            >
              {carregando ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  {aba === "login" ? "Entrar" : "Criar Conta Grátis"}
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          </div>

          <p className="mt-4 text-center text-[10px] text-slate-400">
            Ao continuar, você concorda com os{" "}
            <Link href="/termos-de-uso" className="font-semibold text-blue-700 hover:underline">
              Termos de Uso
            </Link>{" "}
            e{" "}
            <Link
              href="/politica-de-privacidade"
              className="font-semibold text-blue-700 hover:underline"
            >
              Privacidade
            </Link>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
