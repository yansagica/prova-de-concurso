import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import {
  PLANOS_CHECKOUT,
  type PlanoCheckoutId,
} from "@/lib/checkout/planos-config";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: "Usuário não autenticado." },
        { status: 401 }
      );
    }

    const body = (await request.json()) as {
      planoId?: string;
      nome?: string;
      cpf?: string;
    };

    const planoId = body.planoId as PlanoCheckoutId | undefined;
    if (!planoId || !(planoId in PLANOS_CHECKOUT)) {
      return NextResponse.json(
        { error: "Plano inválido." },
        { status: 400 }
      );
    }

    const plano = PLANOS_CHECKOUT[planoId];
    if (plano.metodo !== "pix") {
      return NextResponse.json(
        { error: "Este plano utiliza assinatura recorrente no cartão." },
        { status: 400 }
      );
    }

    const cpfLimpo = (body.cpf ?? "").replace(/\D/g, "");
    if (cpfLimpo.length !== 11) {
      return NextResponse.json(
        { error: "CPF inválido. Informe 11 dígitos." },
        { status: 400 }
      );
    }

    const mpToken = process.env.MERCADO_PAGO_ACCESS_TOKEN;

    // Modo de demonstração quando MERCADO_PAGO_ACCESS_TOKEN ainda não estiver configurado
    if (!mpToken) {
      const fakeId = `pix_demo_${Date.now()}`;
      const fakeQrCode = `00020126580014BR.GOV.BCB.PIX0136questaoconcurso-demo-${plano.id}5204000053039865405${plano.precoNumero.toFixed(2)}5802BR5916QUESTAO CONCURSO6009SAO PAULO62070503***6304DEMO`;
      return NextResponse.json({
        paymentId: fakeId,
        status: "pending",
        qrCode: fakeQrCode,
        qrCodeBase64: null,
        expiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
        modoTeste: true,
        mensagem:
          "Pix gerado em modo de demonstração. Configure MERCADO_PAGO_ACCESS_TOKEN para cobranças reais.",
      });
    }

    const nomePartes = (body.nome?.trim() || user.email?.split("@")[0] || "Aluno").split(" ");
    const firstName = nomePartes[0];
    const lastName = nomePartes.slice(1).join(" ") || "Questão Concurso";

    const mpResponse = await fetch("https://api.mercadopago.com/v1/payments", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${mpToken}`,
        "Content-Type": "application/json",
        "X-Idempotency-Key": `${user.id}-${plano.id}-${Date.now()}`,
      },
      body: JSON.stringify({
        transaction_amount: plano.precoNumero,
        description: `${plano.nome} — Questão Concurso`,
        payment_method_id: "pix",
        external_reference: JSON.stringify({
          user_id: user.id,
          plano_id: plano.id,
          plano_banco: plano.planoBanco,
          duracao_dias: plano.duracaoDias,
        }),
        payer: {
          email: user.email,
          first_name: firstName,
          last_name: lastName,
          identification: {
            type: "CPF",
            number: cpfLimpo,
          },
        },
      }),
    });

    const mpData = await mpResponse.json();
    if (!mpResponse.ok) {
      return NextResponse.json(
        {
          error:
            mpData?.message ||
            "Mercado Pago recusou a geração do Pix. Verifique os dados.",
        },
        { status: 502 }
      );
    }

    const txData = mpData?.point_of_interaction?.transaction_data;

    return NextResponse.json({
      paymentId: String(mpData.id),
      status: mpData.status ?? "pending",
      qrCode: txData?.qr_code ?? "",
      qrCodeBase64: txData?.qr_code_base64 ?? null,
      expiresAt: mpData.date_of_expiration ?? null,
      modoTeste: false,
    });
  } catch (err) {
    console.error("[checkout/pix] erro:", err);
    return NextResponse.json(
      { error: "Erro interno ao gerar pagamento Pix." },
      { status: 500 }
    );
  }
}
