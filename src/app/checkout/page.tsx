import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { resolverPlanoCheckout } from "@/lib/checkout/planos-config";
import { CheckoutView } from "@/components/checkout/checkout-view";

export const metadata: Metadata = {
  title: "Checkout Seguro | Questão Concurso",
  description:
    "Finalize sua assinatura Questão Concurso PRO ou Passe Reta Final com Pix ou cartão via Mercado Pago.",
};

interface CheckoutPageProps {
  searchParams: Promise<{ plano?: string }>;
}

async function CheckoutContent({ searchParams }: CheckoutPageProps) {
  await connection();
  const params = await searchParams;
  const planoInicial = resolverPlanoCheckout(params.plano);

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(
      `/login?next=${encodeURIComponent(`/checkout?plano=${planoInicial}`)}`
    );
  }

  const { data: perfil } = await supabase
    .from("perfis")
    .select("nome, email, plano")
    .eq("id", user.id)
    .maybeSingle();

  const nomeUsuario =
    perfil?.nome ||
    (user.user_metadata?.full_name as string | undefined) ||
    user.email?.split("@")[0] ||
    "Aluno";

  const emailUsuario = perfil?.email || user.email || "";

  return (
    <CheckoutView
      key={planoInicial}
      planoInicial={planoInicial}
      usuario={{
        id: user.id,
        nome: nomeUsuario,
        email: emailUsuario,
      }}
      mpPublicKey={process.env.NEXT_PUBLIC_MERCADO_PAGO_PUBLIC_KEY ?? ""}
    />
  );
}

function CheckoutFallback() {
  return (
    <div className="min-h-[calc(100vh-72px)] bg-[linear-gradient(180deg,#F4F8FF_0%,#FFFFFF_45%,#F8FAFC_100%)] py-12">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="h-9 w-64 animate-pulse rounded-xl bg-slate-200" />
        <div className="mt-8 grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="space-y-6">
            <div className="h-64 animate-pulse rounded-3xl bg-slate-200/80" />
            <div className="h-72 animate-pulse rounded-3xl bg-slate-200/80" />
          </div>
          <div className="h-96 animate-pulse rounded-[28px] bg-blue-950/15" />
        </div>
      </div>
    </div>
  );
}

export default function CheckoutPage({ searchParams }: CheckoutPageProps) {
  return (
    <Suspense fallback={<CheckoutFallback />}>
      <CheckoutContent searchParams={searchParams} />
    </Suspense>
  );
}
