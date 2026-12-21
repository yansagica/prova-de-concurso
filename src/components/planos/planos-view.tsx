"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Check, ChevronDown, CreditCard, QrCode, ShieldCheck, X } from "lucide-react";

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
  const [ciclo, setCiclo] = useState<Ciclo>("anual");
  const [feedback, setFeedback] = useState<string | null>(null);
  const pro = PRO[ciclo];

  return (
    <div className="bg-white text-slate-950">
      <section className="border-b border-slate-200 bg-[linear-gradient(135deg,#EEF4FF_0%,#FFFFFF_58%,#ECFDF5_100%)]">
        <div className="mx-auto grid max-w-[1440px] items-center gap-10 px-5 py-14 sm:px-8 lg:grid-cols-[1fr_.9fr] lg:px-12 lg:py-20">
          <div className="text-center lg:text-left">
          <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-emerald-700">
            Planos transparentes
          </p>
          <h1 className="mx-auto mt-4 max-w-3xl text-4xl font-extrabold leading-[1.05] tracking-[-0.045em] sm:text-5xl lg:mx-0">
            Comece grátis. <span className="text-blue-800">Evolua sem fidelidade.</span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg lg:mx-0">
            Teste o método com 15 questões por dia e desbloqueie treino
            ilimitado, comentários completos e revisão automática quando fizer sentido.
          </p>
          <div className="mt-8 inline-flex rounded-full border border-slate-300 bg-white p-1" role="tablist" aria-label="Período do plano PRO">
            {(Object.keys(PRO) as Ciclo[]).map((item) => (
              <button
                key={item}
                type="button"
                role="tab"
                aria-selected={ciclo === item}
                onClick={() => setCiclo(item)}
                className={`rounded-full px-4 py-2 text-sm font-extrabold capitalize transition sm:px-5 ${
                  ciclo === item ? "bg-[#0B2D63] text-white" : "text-slate-600 hover:text-slate-950"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
          </div>
          <div className="relative aspect-[16/10] overflow-hidden rounded-3xl border border-white shadow-[0_24px_60px_rgba(11,45,99,0.16)]">
            <Image
              src="/images/conquista-aprovacao.webp"
              alt="Concurseiro comemorando evolução nos simulados pelo notebook"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 44vw"
              className="object-cover object-center"
            />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-5 py-14 sm:px-8 lg:px-12">
        {feedback && (
          <div className="mb-6 rounded-2xl border border-blue-200 bg-blue-50 px-5 py-4 text-sm font-semibold text-blue-950" role="status">
            {feedback}
          </div>
        )}
        <div className="grid items-stretch gap-5 lg:grid-cols-3">
          <article className="flex flex-col rounded-3xl border border-slate-200 bg-white p-7">
            <p className="text-sm font-extrabold uppercase tracking-[0.12em] text-slate-500">Grátis</p>
            <p className="mt-5 text-4xl font-extrabold tracking-tight">R$ 0</p>
            <p className="mt-2 text-sm leading-6 text-slate-600">Para conhecer a plataforma e manter o hábito diário.</p>
            <ul className="mt-7 flex-1 space-y-3 text-sm font-semibold text-slate-700">
              {["15 questões por dia", "Cronômetro de prova", "Gabarito oficial", "Com anúncios"].map((item) => (
                <li key={item} className="flex gap-2.5"><Check className="h-5 w-5 shrink-0 text-emerald-600" />{item}</li>
              ))}
            </ul>
            <Link href="/simulados" className="mt-8 inline-flex h-12 items-center justify-center rounded-xl border border-slate-300 text-sm font-extrabold transition hover:border-blue-300 hover:text-blue-900">
              Começar grátis
            </Link>
          </article>

          <article className="relative flex flex-col rounded-3xl bg-[#0B2D63] p-7 text-white shadow-[0_24px_60px_rgba(11,45,99,0.22)] lg:-my-3 lg:py-10">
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
              onClick={() => setFeedback(`Checkout do PRO ${ciclo} (${pro.preco} ${pro.periodo}) pronto para conectar ao Mercado Pago.`)}
              className="mt-8 inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-emerald-500 text-sm font-extrabold text-white transition hover:bg-emerald-400"
            >
              {ciclo === "mensal" ? <CreditCard className="h-4 w-4" /> : <QrCode className="h-4 w-4" />}
              {pro.cta}
            </button>
          </article>

          <article className="flex flex-col rounded-3xl border border-slate-200 bg-white p-7">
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
              onClick={() => setFeedback("Checkout do Passe Reta Final (R$ 44,90 no Pix) pronto para conectar ao Mercado Pago.")}
              className="mt-8 inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-slate-300 text-sm font-extrabold transition hover:border-blue-300 hover:text-blue-900"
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
          <div className="mt-9 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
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
        <div className="mt-9 divide-y divide-slate-200 border-y border-slate-200">
          {FAQS.map((faq) => (
            <details key={faq.q} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-extrabold marker:hidden">
                {faq.q}
                <ChevronDown className="h-5 w-5 shrink-0 text-slate-400 transition group-open:rotate-180" />
              </summary>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">{faq.a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
