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
      cardTokenId?: string;
      email?: string;
    };

    const planoId = body.planoId as PlanoCheckoutId | undefined;
    if (!planoId || !(planoId in PLANOS_CHECKOUT)) {
      return NextResponse.json(
        { error: "Plano inválido." },
        { status: 400 }
      );
    }

    const plano = PLANOS_CHECKOUT[planoId];
    if (plano.metodo !== "cartao_recorrente") {
      return NextResponse.json(
        { error: "Este plano utiliza pagamento via Pix." },
        { status: 400 }
      );
    }

    if (!body.cardTokenId) {
      return NextResponse.json(
        { error: "Token do cartão não informado." },
        { status: 400 }
      );
    }

    const mpToken = process.env.MERCADO_PAGO_ACCESS_TOKEN;

    // Modo de demonstração quando MERCADO_PAGO_ACCESS_TOKEN ainda não estiver configurado
    if (!mpToken) {
      return NextResponse.json({
        subscriptionId: `sub_demo_${Date.now()}`,
        status: "authorized",
        modoTeste: true,
        mensagem:
          "Assinatura PRO Mensal simulada com sucesso! Configure MERCADO_PAGO_ACCESS_TOKEN para ativar cobranças reais.",
      });
    }

    const mpResponse = await fetch("https://api.mercadopago.com/preapproval", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${mpToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        reason: `${plano.nome} — Questão Concurso`,
        payer_email: body.email || user.email,
        card_token_id: body.cardTokenId,
        external_reference: JSON.stringify({
          user_id: user.id,
          plano_id: plano.id,
          plano_banco: plano.planoBanco,
        }),
        auto_recurring: {
          frequency: 1,
          frequency_type: "months",
          transaction_amount: plano.precoNumero,
          currency_id: "BRL",
        },
        status: "authorized",
      }),
    });

    const mpData = await mpResponse.json();
    if (!mpResponse.ok) {
      return NextResponse.json(
        {
          error:
            mpData?.message ||
            "Mercado Pago não autorizou a assinatura recorrente.",
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      subscriptionId: String(mpData.id),
      status: mpData.status ?? "authorized",
      modoTeste: false,
      mensagem: "Assinatura PRO Mensal ativada com sucesso!",
    });
  } catch (err) {
    console.error("[checkout/assinatura] erro:", err);
    return NextResponse.json(
      { error: "Erro interno ao processar assinatura." },
      { status: 500 }
    );
  }
}
