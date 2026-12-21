"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Award,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Crown,
  Loader2,
  Lock,
  Play,
  Target,
  XCircle,
} from "lucide-react";

interface MinhaContaData {
  perfil: {
    id: string;
    nome: string | null;
    email: string | null;
    plano: string;
    is_admin: boolean;
  };
  isPro: boolean;
  resumo: {
    totalRespondidas: number;
    totalAcertos: number;
    totalErros: number;
    taxaAcerto: number;
  };
  porDisciplina: Array<{
    disciplina: string;
    total: number;
    acertos: number;
    taxa: number;
  }>;
  cadernoErros: Array<{
    questaoId: string;
    enunciado: string;
    disciplina: string;
    ano: number;
    alternativaMarcada: string;
    gabarito: string;
    respondidoEm: string;
  }>;
}

const PLANO_LABEL: Record<string, string> = {
  free: "Plano Grátis",
  pro_mensal: "PRO Mensal",
  pro_anual: "PRO Anual",
  reta_final: "Passe Reta Final",
};

export default function MinhaContaPage() {
  const router = useRouter();
  const [dados, setDados] = useState<MinhaContaData | null>(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    fetch("/api/portal/minha-conta")
      .then(async (res) => {
        if (res.status === 401) {
          router.replace("/login");
          return null;
        }
        return res.json();
      })
      .then((data) => {
        if (data && !data.error) {
          setDados(data);
        }
      })
      .finally(() => setCarregando(false));
  }, [router]);

  if (carregando) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-5xl items-center justify-center px-4">
        <Loader2 className="h-7 w-7 animate-spin text-blue-800" />
      </div>
    );
  }

  if (!dados) {
    return null;
  }

  const { perfil, isPro, resumo, porDisciplina, cadernoErros } = dados;
  const nomeExibicao =
    perfil.nome || perfil.email?.split("@")[0] || "Concurseiro";

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
      {/* Cabeçalho do Aluno */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${
                isPro
                  ? "bg-amber-100 text-amber-900"
                  : "bg-slate-100 text-slate-700"
              }`}
            >
              {isPro && <Crown className="h-3 w-3 text-amber-600" />}
              {PLANO_LABEL[perfil.plano] ?? perfil.plano}
            </span>
            {perfil.is_admin && (
              <span className="rounded-full bg-blue-100 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-blue-800">
                Admin
              </span>
            )}
            {perfil.is_admin && (
              <Link href="/admin/importar" className="rounded-full bg-blue-900 px-3 py-1 text-[11px] font-extrabold text-white hover:bg-blue-800">
                Abrir área admin
              </Link>
            )}
          </div>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900">
            Olá, {nomeExibicao}
          </h1>
          <p className="text-xs text-slate-500">{perfil.email}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {!isPro && (
            <Link
              href="/planos"
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs font-bold text-amber-900 transition hover:bg-amber-100"
            >
              <Crown className="h-3.5 w-3.5 text-amber-600" />
              Virar PRO
            </Link>
          )}
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-900 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-blue-800"
          >
            <Play className="h-3.5 w-3.5" />
            Novo Simulado
          </Link>
        </div>
      </div>

      {/* KPIs Compactos */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold">Respondidas</span>
            <BookOpen className="h-4 w-4 text-blue-700" />
          </div>
          <p className="mt-2 font-mono text-2xl font-extrabold text-slate-900">
            {resumo.totalRespondidas}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold">Acertos</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 font-mono text-2xl font-extrabold text-emerald-700">
            {resumo.totalAcertos}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold">Erros</span>
            <XCircle className="h-4 w-4 text-rose-500" />
          </div>
          <p className="mt-2 font-mono text-2xl font-extrabold text-rose-600">
            {resumo.totalErros}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold">Aproveitamento</span>
            <Target className="h-4 w-4 text-blue-700" />
          </div>
          <p className="mt-2 font-mono text-2xl font-extrabold text-blue-900">
            {resumo.taxaAcerto}%
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Raio-X por Disciplina */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs lg:col-span-5">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-blue-800" />
            <h2 className="text-sm font-extrabold text-slate-900">
              Desempenho por Disciplina
            </h2>
          </div>

          {porDisciplina.length === 0 ? (
            <p className="mt-6 text-center text-xs text-slate-500">
              Resolva seu primeiro simulado para ver seu Raio-X por matéria.
            </p>
          ) : (
            <div className="mt-4 space-y-3.5">
              {porDisciplina.map((item) => (
                <div key={item.disciplina}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-800">
                      {item.disciplina}
                    </span>
                    <span className="font-mono text-[11px] font-semibold text-slate-500">
                      {item.acertos}/{item.total} ({item.taxa}%)
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full transition-all ${
                        item.taxa >= 70
                          ? "bg-emerald-500"
                          : item.taxa >= 50
                            ? "bg-amber-500"
                            : "bg-rose-500"
                      }`}
                      style={{ width: `${item.taxa}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Caderno de Erros Automático */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Award className="h-4 w-4 text-rose-600" />
              <h2 className="text-sm font-extrabold text-slate-900">
                Caderno de Erros Automático
              </h2>
              <span className="font-mono text-[11px] font-semibold text-slate-500">
                ({cadernoErros.length})
              </span>
            </div>
            {isPro && cadernoErros.length > 0 && (
              <Link
                href="/simulado/praticar?modo=erros"
                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-bold text-white shadow-2xs transition hover:bg-rose-700"
              >
                <Play className="h-3 w-3 fill-current" />
                Refazer só as que errei
              </Link>
            )}
          </div>

          {!isPro ? (
            <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50/70 p-5 text-center">
              <Lock className="mx-auto h-6 w-6 text-amber-700" />
              <p className="mt-2 text-xs font-bold text-slate-900">
                Recurso exclusivo para assinantes PRO
              </p>
              <p className="mt-1 text-[11px] text-slate-600">
                Desbloqueie seu Caderno de Erros automático e comentários completos
                para revisar exatamente o que você errou.
              </p>
              <Link
                href="/planos"
                className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-blue-900 px-4 py-2 text-xs font-bold text-white hover:bg-blue-800"
              >
                <Crown className="h-3.5 w-3.5 text-amber-300" />
                Conhecer Planos PRO
              </Link>
            </div>
          ) : cadernoErros.length === 0 ? (
            <p className="mt-6 text-center text-xs text-slate-500">
              Nenhum erro registrado até o momento. Continue treinando!
            </p>
          ) : (
            <div className="mt-4 max-h-80 space-y-2.5 overflow-y-auto pr-1">
              {cadernoErros.map((errItem) => (
                <div
                  key={errItem.questaoId}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-blue-900">
                      {errItem.disciplina} • {errItem.ano}
                    </span>
                    <div className="flex items-center gap-2 font-mono text-[11px] font-bold">
                      <span className="text-rose-600">
                        Você: {errItem.alternativaMarcada}
                      </span>
                      <span className="text-emerald-700">
                        Gabarito: {errItem.gabarito}
                      </span>
                    </div>
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-700">
                    {errItem.enunciado}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
