"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { ArrowRight, Check, ChevronDown, CreditCard, Crown, QrCode, ShieldCheck, Sparkles, Timer, X } from "lucide-react";

type Ciclo = "mensal" | "semestral" | "anual";

const PRO = {
  mensal: {
    preco: "R$ 19,90",
    periodo: "por mês",
    detalhe: "Cartão recorrente · cancele quando quiser",
    cta: "Assinar mensal",
  },
  semestral: {
    preco: "R$ 99",
    periodo: "por 6 meses",
    detalhe: "Pix pré-pago · equivale a R$ 16,50/mês",
    cta: "Assinar semestral",
  },
  anual: {
    preco: "R$ 179",
    periodo: "por 12 meses",
    detalhe: "Pix pré-pago · equivale a R$ 14,92/mês",
    cta: "Assinar anual",
  },
} satisfies Record<Ciclo, { preco: string; periodo: string; detalhe: string; cta: string }>;

const COMPARATIVO = [
  ["Questões por dia", "15", "Ilimitadas", "Ilimitadas"],
  ["Cronômetro e cartão de respostas", true, true, true],
  ["Gabarito oficial", true, true, true],
  ["Comentário alternativa por alternativa", false, true, true],
  ["Caderno automático de erros", false, true, true],
  ["Desempenho por disciplina e assunto", false, true, true],
  ["Sem anúncios", false, true, true],
] as const;

const FAQS = [
  {
    q: "Preciso de cartão para começar?",
    a: "Não. O plano gratuito permite resolver 15 questões por dia. O cartão só é necessário se você escolher o PRO mensal recorrente.",
  },
  {
    q: "Qual é a diferença entre semestral e anual?",
    a: "Os recursos são os mesmos. Semestral e anual são pagos antecipadamente no Pix; o anual tem o menor custo mensal.",
  },
  {
    q: "O Passe Reta Final renova automaticamente?",
    a: "Não. Ele é um pagamento único no Pix e libera os recursos PRO por 90 dias. Ao final, a conta volta ao plano gratuito.",
  },
  {
    q: "De onde vêm as questões?",
    a: "As questões oficiais vêm de provas já aplicadas e publicadas pela banca ou pelo órgão. Questões inéditas geradas com apoio de IA são identificadas separadamente.",
  },
];

function ValorComparativo({ valor }: { valor: string | boolean }) {
  if (typeof valor === "string") return <span className="font-bold text-slate-800">{valor}</span>;
  return valor ? (
    <Check className="mx-auto h-5 w-5 text-emerald-600" aria-label="Incluído" />
  ) : (
    <X className="mx-auto h-5 w-5 text-slate-300" aria-label="Não incluído" />
  );
}

export function PlanosView() {
  const router = useRouter();
  const [ciclo, setCiclo] = useState<Ciclo>("anual");
  const [feedback, setFeedback] = useState<string | null>(null);
  const pro = PRO[ciclo];

  async function irParaCheckout(planoDestino: string) {
    const checkoutUrl = `/checkout?plano=${planoDestino}`;
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      router.push(`/login?next=${encodeURIComponent(checkoutUrl)}`);
      return;
    }

    router.push(checkoutUrl);
  }

  function handleAssinarPro() {
    return irParaCheckout(`pro-${ciclo}`);
  }

  return (
    <div className="bg-white text-slate-950">
      <section className="relative overflow-hidden bg-[radial-gradient(circle_at_85%_0%,rgba(0,201,133,0.28),transparent_34%),linear-gradient(135deg,#061D42_0%,#0B2D63_58%,#0D3674_100%)] text-white">
        <div className="mx-auto grid max-w-[1440px] items-center gap-12 px-5 py-12 sm:px-8 lg:grid-cols-[1.05fr_.95fr] lg:px-12 lg:py-16">
          <div className="text-center lg:text-left">
            <p className="inline-flex items-center gap-2 rounded-full border border-emerald-300/25 bg-emerald-400/10 px-4 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.14em] text-emerald-200">
              <Sparkles className="h-4 w-4" /> Planos transparentes, sem fidelidade
            </p>
            <h1 className="mx-auto mt-6 max-w-3xl text-5xl font-extrabold leading-[1.02] tracking-[-0.045em] sm:text-6xl lg:mx-0">
              Comece grátis. <span className="text-emerald-300">Evolua sem limite.</span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-blue-100 lg:mx-0">
              15 questões por dia para manter o ritmo. Quando o limite travar
              seu treino, o PRO libera tudo por menos que uma taxa de inscrição.
            </p>
            <p className="mt-8 flex items-center justify-center gap-2 text-sm font-semibold text-blue-200 lg:justify-start">
              <ShieldCheck className="h-5 w-5 text-emerald-300" />
              Sem cartão para começar · cancele o mensal quando quiser
            </p>
          </div>
          <div className="relative">
            <div className="relative aspect-[16/10] overflow-hidden rounded-[32px] border border-white/20 shadow-[0_36px_90px_rgba(0,0,0,0.38)]">
              <Image
                src="/images/conquista-aprovacao.webp"
                alt="Concurseiro comemorando evolução nos simulados pelo notebook"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 44vw"
                className="object-cover object-center"
              />
              <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(0deg,rgba(6,29,66,0.42),transparent_52%)]" />
            </div>
            <div className="absolute -bottom-5 left-5 flex items-center gap-3 rounded-2xl border border-white/25 bg-[#061D42]/80 px-4 py-3 shadow-2xl backdrop-blur-md">
              <Crown className="h-6 w-6 text-emerald-300" />
              <span className="text-sm font-extrabold">PRO a partir de R$ 14,92/mês
                <span className="block text-xs font-semibold text-blue-200">no plano anual no Pix</span>
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-5 py-14 sm:px-8 lg:px-12">
        {feedback && (
          <div className="mb-6 rounded-2xl border border-blue-200 bg-blue-50 px-5 py-4 text-sm font-semibold text-blue-950" role="status">
            {feedback}
          </div>
        )}
        <div className="mb-10 flex flex-col items-center text-center">
          <div className="flex w-full max-w-md rounded-full border border-slate-200 bg-slate-100 p-1.5 sm:inline-flex sm:w-auto" role="tablist" aria-label="Período do plano PRO">
            {(Object.keys(PRO) as Ciclo[]).map((item) => (
              <button
                key={item}
                type="button"
                role="tab"
                aria-selected={ciclo === item}
                onClick={() => setCiclo(item)}
                className={`flex flex-1 flex-col items-center justify-center gap-0.5 rounded-full px-2 py-2 text-sm font-extrabold capitalize transition sm:flex-none sm:flex-row sm:gap-0 sm:px-6 sm:py-2.5 ${
                  ciclo === item
                    ? "bg-emerald-600 text-white shadow-[0_8px_22px_rgba(5,150,105,0.28)]"
                    : "text-slate-600 hover:text-slate-950"
                }`}
              >
                {item}
                {item === "anual" && (
                  <span className={`rounded-full px-2 py-0.5 text-[10px] sm:ml-2 ${ciclo === item ? "bg-white/20 text-white" : "bg-emerald-100 text-emerald-800"}`}>
                    -25%
                  </span>
                )}
                {item === "semestral" && (
                  <span className={`rounded-full px-2 py-0.5 text-[10px] sm:ml-2 ${ciclo === item ? "bg-white/20 text-white" : "bg-emerald-100 text-emerald-800"}`}>
                    -17%
                  </span>
                )}
              </button>
            ))}
          </div>
          <p className="mt-3 text-sm font-bold text-slate-700" aria-live="polite">
            PRO {ciclo}: <span className="text-slate-950">{pro.preco}</span>{" "}
            <span className="font-semibold text-slate-500">{pro.periodo}</span>
          </p>
        </div>
        <div className="grid items-stretch gap-5 lg:grid-cols-3">
          <article className="flex flex-col rounded-[28px] border border-slate-200 bg-white p-8 shadow-[0_18px_50px_rgba(15,23,42,0.06)] transition hover:-translate-y-1 hover:shadow-[0_28px_70px_rgba(15,23,42,0.1)]">
            <p className="text-sm font-extrabold uppercase tracking-[0.12em] text-slate-500">Grátis</p>
            <p className="mt-5 text-4xl font-extrabold tracking-tight">R$ 0</p>
            <p className="mt-2 text-sm leading-6 text-slate-600">Para conhecer a plataforma e manter o hábito diário.</p>
            <ul className="mt-7 flex-1 space-y-3 text-sm font-semibold text-slate-700">
              {["15 questões por dia", "Cronômetro de prova", "Gabarito oficial", "Com anúncios"].map((item) => (
                <li key={item} className="flex gap-2.5"><Check className="h-5 w-5 shrink-0 text-emerald-600" />{item}</li>
              ))}
            </ul>
            <Link href="/simulados" className="mt-8 inline-flex h-14 items-center justify-center gap-2 rounded-2xl border-2 border-slate-200 text-base font-extrabold transition hover:border-blue-300 hover:text-blue-900">
              Começar grátis
            </Link>
          </article>

          <article
            key={ciclo}
            className="relative flex animate-[planCardSwitch_0.6s_cubic-bezier(0.22,1,0.36,1)] flex-col overflow-hidden rounded-[28px] bg-[radial-gradient(circle_at_90%_0%,rgba(0,201,133,0.34),transparent_38%),linear-gradient(150deg,#0D3674,#061D42)] p-8 text-white shadow-[0_36px_90px_rgba(11,45,99,0.34)] ring-1 ring-emerald-300/30 transition hover:-translate-y-1 lg:-my-4 lg:py-12"
          >
            <span className="absolute right-6 top-6 rounded-full bg-emerald-500 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wide text-white">
              Recomendado
            </span>
            <p className="text-sm font-extrabold uppercase tracking-[0.12em] text-emerald-300">PRO {ciclo}</p>
            <p className="mt-5 text-5xl font-extrabold tracking-tight">{pro.preco}</p>
            <p className="mt-1 font-bold text-blue-200">{pro.periodo}</p>
            <p className="mt-3 text-sm leading-6 text-blue-100">{pro.detalhe}</p>
            <ul className="mt-7 flex-1 space-y-3 text-sm font-semibold text-blue-50">
              {["Questões ilimitadas", "Comentário alternativa por alternativa", "Caderno automático de erros", "Desempenho por assunto", "Sem anúncios"].map((item) => (
                <li key={item} className="flex gap-2.5"><Check className="h-5 w-5 shrink-0 text-emerald-300" />{item}</li>
              ))}
            </ul>
            <button
              type="button"
              onClick={handleAssinarPro}
              className="group mt-8 inline-flex h-14 items-center justify-center gap-2 rounded-2xl bg-[linear-gradient(135deg,#00C985,#047857)] text-base font-extrabold text-white shadow-[0_18px_40px_rgba(0,168,107,0.38)] transition hover:-translate-y-0.5"
            >
              {ciclo === "mensal" ? <CreditCard className="h-4 w-4" /> : <QrCode className="h-4 w-4" />}
              {pro.cta}
            </button>
          </article>

          <article className="flex flex-col rounded-[28px] border border-slate-200 bg-white p-8 shadow-[0_18px_50px_rgba(15,23,42,0.06)] transition hover:-translate-y-1 hover:shadow-[0_28px_70px_rgba(15,23,42,0.1)]">
            <p className="text-sm font-extrabold uppercase tracking-[0.12em] text-slate-500">Passe Reta Final</p>
            <p className="mt-5 text-4xl font-extrabold tracking-tight">R$ 44,90</p>
            <p className="mt-2 text-sm leading-6 text-slate-600">90 dias de PRO em pagamento único no Pix, sem renovação automática.</p>
            <ul className="mt-7 flex-1 space-y-3 text-sm font-semibold text-slate-700">
              {["Todos os recursos PRO", "Ideal para um edital", "Sem cartão de crédito", "Sem cobrança surpresa"].map((item) => (
                <li key={item} className="flex gap-2.5"><Check className="h-5 w-5 shrink-0 text-emerald-600" />{item}</li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => irParaCheckout("reta-final")}
              className="mt-8 inline-flex h-14 items-center justify-center gap-2 rounded-2xl bg-slate-950 text-base font-extrabold text-white transition hover:-translate-y-0.5 hover:bg-blue-900"
            >
              <QrCode className="h-4 w-4" /> Comprar passe
            </button>
          </article>
        </div>

        <p className="mt-8 flex items-center justify-center gap-2 text-center text-sm font-semibold text-slate-600">
          <ShieldCheck className="h-5 w-5 text-emerald-600" />
          Pagamento processado pelo Mercado Pago. Cancele o mensal quando quiser.
        </p>
      </section>

      <section className="border-y border-slate-200 bg-slate-50">
        <div className="mx-auto max-w-5xl px-5 py-16 sm:px-8">
          <h2 className="text-center text-3xl font-extrabold tracking-[-0.035em]">Compare os planos</h2>
          <div className="mt-9 overflow-x-auto rounded-[24px] border border-slate-200 bg-white shadow-[0_20px_55px_rgba(15,23,42,0.07)]">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-4 font-extrabold">Recurso</th>
                  <th className="px-5 py-4 text-center font-extrabold">Grátis</th>
                  <th className="px-5 py-4 text-center font-extrabold text-blue-900">PRO</th>
                  <th className="px-5 py-4 text-center font-extrabold">Reta Final</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {COMPARATIVO.map(([recurso, free, proValor, passe]) => (
                  <tr key={recurso}>
                    <th className="px-5 py-4 font-bold text-slate-700">{recurso}</th>
                    <td className="px-5 py-4 text-center"><ValorComparativo valor={free} /></td>
                    <td className="px-5 py-4 text-center"><ValorComparativo valor={proValor} /></td>
                    <td className="px-5 py-4 text-center"><ValorComparativo valor={passe} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-5 py-16 sm:px-8">
        <h2 className="text-center text-3xl font-extrabold tracking-[-0.035em]">Perguntas frequentes</h2>
        <div className="mt-9 space-y-3">
          {FAQS.map((faq) => (
            <details key={faq.q} className="group rounded-2xl border border-slate-200 bg-white px-6 py-5 shadow-[0_10px_30px_rgba(15,23,42,0.04)]">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-extrabold marker:hidden">
                {faq.q}
                <ChevronDown className="h-5 w-5 shrink-0 text-slate-400 transition group-open:rotate-180" />
              </summary>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">{faq.a}</p>
            </details>
          ))}
        </div>
      </section>
      <section className="mx-auto max-w-[1440px] px-5 pb-20 sm:px-8 lg:px-12">
        <div className="flex flex-col items-center gap-6 rounded-[32px] bg-[radial-gradient(circle_at_10%_0%,rgba(0,201,133,0.3),transparent_36%),linear-gradient(135deg,#0D3674,#061D42)] px-8 py-12 text-center text-white shadow-[0_30px_80px_rgba(11,45,99,0.28)]">
          <Timer className="h-9 w-9 text-emerald-300" />
          <h2 className="max-w-2xl text-3xl font-extrabold tracking-[-0.035em] sm:text-4xl">
            Seu próximo ponto pode estar no erro que você ainda não revisou.
          </h2>
          <Link href="/simulados" className="group inline-flex h-14 items-center gap-2.5 rounded-2xl bg-[linear-gradient(135deg,#00C985,#047857)] px-8 text-base font-extrabold text-white shadow-[0_18px_40px_rgba(0,168,107,0.38)] transition hover:-translate-y-0.5">
            Começar grátis agora <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </section>
    </div>
  );
}
