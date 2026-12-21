"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  Crown,
  Loader2,
  Lock,
  QrCode,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  PLANOS_CHECKOUT,
  type PlanoCheckoutId,
} from "@/lib/checkout/planos-config";

interface CheckoutViewProps {
  planoInicial: PlanoCheckoutId;
  usuario: {
    id: string;
    nome: string;
    email: string;
  };
  mpPublicKey: string;
}

interface PixResponse {
  paymentId: string;
  status: string;
  qrCode: string;
  qrCodeBase64?: string | null;
  expiresAt?: string | null;
  modoTeste?: boolean;
  mensagem?: string;
}

declare global {
  interface Window {
    MercadoPago?: new (
      publicKey: string,
      options?: { locale?: string }
    ) => {
      bricks: () => {
        create: (
          brick: string,
          containerId: string,
          settings: Record<string, unknown>
        ) => Promise<{ unmount?: () => void }>;
      };
    };
  }
}

const PLANO_ORDEM: PlanoCheckoutId[] = [
  "pro-anual",
  "pro-semestral",
  "pro-mensal",
  "reta-final",
];

function formatarCpf(valor: string) {
  const digitos = valor.replace(/\D/g, "").slice(0, 11);
  return digitos
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
}

function formatarCartao(valor: string) {
  const digitos = valor.replace(/\D/g, "").slice(0, 16);
  return digitos.replace(/(\d{4})(?=\d)/g, "$1 ");
}

function formatarValidade(valor: string) {
  const digitos = valor.replace(/\D/g, "").slice(0, 4);
  if (digitos.length <= 2) return digitos;
  return `${digitos.slice(0, 2)}/${digitos.slice(2)}`;
}

export function CheckoutView({
  planoInicial,
  usuario,
  mpPublicKey,
}: CheckoutViewProps) {
  const router = useRouter();
  const [planoId, setPlanoId] = useState<PlanoCheckoutId>(planoInicial);
  const [nomeCompleto, setNomeCompleto] = useState(usuario.nome);
  const [cpf, setCpf] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  // Estado Pix
  const [pixDados, setPixDados] = useState<PixResponse | null>(null);
  const [copiado, setCopiado] = useState(false);

  // Estado Cartão (modo preview/teste quando MP Public Key não estiver configurada)
  const [numeroCartao, setNumeroCartao] = useState("");
  const [titularCartao, setTitularCartao] = useState(usuario.nome);
  const [validadeCartao, setValidadeCartao] = useState("");
  const [cvvCartao, setCvvCartao] = useState("");
  const [assinaturaSucesso, setAssinaturaSucesso] = useState<{
    mensagem: string;
    modoTeste?: boolean;
  } | null>(null);

  // Mercado Pago Card Payment Brick
  const [brickCarregando, setBrickCarregando] = useState(false);
  const brickControllerRef = useRef<{ unmount?: () => void } | null>(null);
  const nomeCompletoRef = useRef(nomeCompleto);
  nomeCompletoRef.current = nomeCompleto;

  const plano = PLANOS_CHECKOUT[planoId];
  const temMpPublicKey = Boolean(mpPublicKey.trim());

  function trocarPlano(novoId: PlanoCheckoutId) {
    setPlanoId(novoId);
    setErro(null);
    setPixDados(null);
    setAssinaturaSucesso(null);
    router.replace(`/checkout?plano=${novoId}`, { scroll: false });
  }

  // Carrega o Card Payment Brick oficial do Mercado Pago quando for plano mensal e a Public Key estiver configurada
  useEffect(() => {
    if (plano.metodo !== "cartao_recorrente" || !temMpPublicKey) {
      return;
    }

    let cancelado = false;
    setBrickCarregando(true);
    setErro(null);

    async function inicializarBrick() {
      try {
        if (!window.MercadoPago) {
          await new Promise<void>((resolve, reject) => {
            const existing = document.querySelector<HTMLScriptElement>(
              'script[src="https://sdk.mercadopago.com/js/v2"]'
            );
            if (existing) {
              existing.addEventListener("load", () => resolve(), { once: true });
              existing.addEventListener(
                "error",
                () => reject(new Error("Falha ao carregar SDK do Mercado Pago.")),
                { once: true }
              );
              return;
            }
            const script = document.createElement("script");
            script.src = "https://sdk.mercadopago.com/js/v2";
            script.async = true;
            script.onload = () => resolve();
            script.onerror = () =>
              reject(new Error("Falha ao carregar SDK do Mercado Pago."));
            document.body.appendChild(script);
          });
        }

        if (cancelado || !window.MercadoPago) return;

        if (brickControllerRef.current?.unmount) {
          brickControllerRef.current.unmount();
          brickControllerRef.current = null;
        }

        const mp = new window.MercadoPago(mpPublicKey, { locale: "pt-BR" });
        const bricksBuilder = mp.bricks();

        const controller = await bricksBuilder.create(
          "cardPayment",
          "mp-card-brick-container",
          {
            initialization: {
              amount: plano.precoNumero,
              payer: {
                email: usuario.email,
              },
            },
            customization: {
              visual: {
                style: {
                  theme: "default",
                  customVariables: {
                    baseColor: "#059669",
                    borderRadiusMedium: "12px",
                  },
                },
              },
              paymentMethods: {
                maxInstallments: 1,
              },
            },
            callbacks: {
              onReady: () => {
                if (!cancelado) setBrickCarregando(false);
              },
              onSubmit: async (cardFormData: Record<string, unknown>) => {
                setErro(null);
                setCarregando(true);
                try {
                  const res = await fetch("/api/checkout/assinatura", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      planoId,
                      cardTokenId: cardFormData.token,
                      email: usuario.email,
                      nome: nomeCompletoRef.current.trim() || usuario.nome,
                    }),
                  });
                  const data = await res.json();
                  if (!res.ok) {
                    throw new Error(
                      data.error || "Não foi possível criar a assinatura."
                    );
                  }
                  setAssinaturaSucesso({
                    mensagem:
                      data.mensagem ||
                      "Assinatura PRO Mensal criada com sucesso!",
                    modoTeste: data.modoTeste,
                  });
                } catch (err) {
                  setErro(
                    err instanceof Error
                      ? err.message
                      : "Erro ao processar assinatura."
                  );
                } finally {
                  setCarregando(false);
                }
              },
              onError: () => {
                if (!cancelado) {
                  setBrickCarregando(false);
                  setErro(
                    "Não foi possível carregar o formulário do Mercado Pago. Verifique a Public Key."
                  );
                }
              },
            },
          }
        );

        brickControllerRef.current = controller;
      } catch (err) {
        if (!cancelado) {
          setBrickCarregando(false);
          setErro(
            err instanceof Error
              ? err.message
              : "Erro ao inicializar Mercado Pago."
          );
        }
      }
    }

    inicializarBrick();

    return () => {
      cancelado = true;
      if (brickControllerRef.current?.unmount) {
        brickControllerRef.current.unmount();
        brickControllerRef.current = null;
      }
    };
  }, [plano.metodo, plano.precoNumero, planoId, temMpPublicKey, mpPublicKey, usuario.email, usuario.nome]);

  async function handleGerarPix(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);

    const cpfLimpo = cpf.replace(/\D/g, "");
    if (cpfLimpo.length !== 11) {
      setErro("Informe um CPF válido com 11 dígitos para gerar o Pix.");
      return;
    }

    setCarregando(true);
    try {
      const res = await fetch("/api/checkout/pix", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planoId,
          nome: nomeCompleto.trim() || usuario.nome,
          cpf: cpfLimpo,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Não foi possível gerar o Pix.");
      }
      setPixDados(data);
    } catch (err) {
      setErro(
        err instanceof Error ? err.message : "Erro ao gerar o pagamento Pix."
      );
    } finally {
      setCarregando(false);
    }
  }

  async function handleAssinarCartaoPreview(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);

    const cpfLimpo = cpf.replace(/\D/g, "");
    if (cpfLimpo.length !== 11) {
      setErro("Informe um CPF válido com 11 dígitos.");
      return;
    }
    if (numeroCartao.replace(/\D/g, "").length < 13) {
      setErro("Informe um número de cartão válido para testar.");
      return;
    }
    if (validadeCartao.length < 5 || cvvCartao.length < 3) {
      setErro("Preencha a validade (MM/AA) e o CVV do cartão.");
      return;
    }

    setCarregando(true);
    try {
      const res = await fetch("/api/checkout/assinatura", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planoId,
          cardTokenId: "test_card_token",
          email: usuario.email,
          nome: titularCartao.trim() || usuario.nome,
          cpf: cpfLimpo,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Erro ao simular assinatura.");
      }
      setAssinaturaSucesso({
        mensagem: data.mensagem || "Assinatura criada em modo de teste!",
        modoTeste: data.modoTeste,
      });
    } catch (err) {
      setErro(
        err instanceof Error ? err.message : "Erro ao processar assinatura."
      );
    } finally {
      setCarregando(false);
    }
  }

  async function copiarCodigoPix() {
    if (!pixDados?.qrCode) return;
    await navigator.clipboard.writeText(pixDados.qrCode);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2500);
  }

  return (
    <div className="min-h-[calc(100vh-72px)] bg-[linear-gradient(180deg,#F4F8FF_0%,#FFFFFF_45%,#F8FAFC_100%)] py-6 sm:py-8">
      <div className="mx-auto max-w-[1120px] px-5 sm:px-8">
        {/* Topo */}
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Link
              href="/planos"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-500 transition hover:text-blue-900"
            >
              <ArrowLeft className="h-4 w-4" />
              Voltar para planos
            </Link>
            <h1 className="mt-2 text-2xl font-extrabold tracking-[-0.04em] text-slate-950 sm:text-3xl">
              Finalize seu acesso
            </h1>
          </div>
          <div className="inline-flex w-fit items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-extrabold text-emerald-800">
            <Lock className="h-3.5 w-3.5" />
            Ambiente seguro · Mercado Pago
          </div>
        </div>

        {/* Grid principal: Pagamento (esquerda) + Resumo (direita) */}
        <div className="grid items-start gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          {/* Coluna Esquerda: Dados + Pagamento */}
          <div className="space-y-4">
            {/* Dados da conta */}
            <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-[0_16px_45px_rgba(15,23,42,0.05)] sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-lg font-extrabold text-slate-950">
                  Passo 1 de 2 · Seus dados
                </h2>
                <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-800">
                  Conta conectada
                </span>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-500">
                    Nome completo
                  </label>
                  <input
                    type="text"
                    value={nomeCompleto}
                    onChange={(e) => setNomeCompleto(e.target.value)}
                    placeholder="Seu nome completo"
                    className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 text-sm font-semibold text-slate-900 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
                  />
                </div>
                <div className="flex items-end pb-1">
                  <p className="text-sm font-semibold text-slate-500">
                    Conta conectada: <span className="font-extrabold text-slate-800">{usuario.email}</span>
                  </p>
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-500">
                    CPF (obrigatório pelo Mercado Pago)
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={cpf}
                    onChange={(e) => setCpf(formatarCpf(e.target.value))}
                    placeholder="000.000.000-00"
                    className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 text-sm font-semibold text-slate-900 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
                  />
                </div>
              </div>
            </section>

            {/* Pagamento */}
            <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-[0_16px_45px_rgba(15,23,42,0.05)] sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-extrabold text-slate-950">
                  Passo 2 de 2 · Pagamento
                </h2>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-extrabold text-slate-700">
                  {plano.metodo === "pix" ? (
                    <>
                      <QrCode className="h-3.5 w-3.5 text-emerald-600" />
                      Pix instantâneo
                    </>
                  ) : (
                    <>
                      <CreditCard className="h-3.5 w-3.5 text-blue-700" />
                      Cartão recorrente
                    </>
                  )}
                </span>
              </div>

              {erro && (
                <div className="mt-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
                  {erro}
                </div>
              )}

              {/* Fluxo PIX */}
              {plano.metodo === "pix" && (
                <div className="mt-5">
                  {!pixDados ? (
                    <form onSubmit={handleGerarPix} className="space-y-4">
                      <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/60 p-4 text-sm text-emerald-950">
                        <p className="font-extrabold">
                          Liberação imediata após o pagamento
                        </p>
                        <p className="mt-1 text-xs leading-5 text-emerald-800">
                          Ao clicar abaixo, geramos um QR Code Pix exclusivo do
                          Mercado Pago. Sem renovação automática e sem precisar
                          de cartão.
                        </p>
                      </div>

                      <button
                        type="submit"
                        disabled={carregando}
                        className="inline-flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-[linear-gradient(135deg,#00C985,#047857)] px-6 text-base font-extrabold text-white shadow-[0_16px_36px_rgba(5,150,105,0.28)] transition hover:-translate-y-0.5 disabled:opacity-60"
                      >
                        {carregando ? (
                          <>
                            <Loader2 className="h-5 w-5 animate-spin" />
                            Gerando QR Code Pix...
                          </>
                        ) : (
                          <>
                            <QrCode className="h-5 w-5" />
                            Gerar Pix de {plano.precoFormatado}
                          </>
                        )}
                      </button>
                    </form>
                  ) : (
                    <div className="space-y-5">
                      {pixDados.modoTeste && (
                        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-900">
                          <strong>Modo de demonstração:</strong> adicione{" "}
                          <code>MERCADO_PAGO_ACCESS_TOKEN</code> no{" "}
                          <code>.env.local</code> para gerar cobranças reais do
                          Mercado Pago.
                        </div>
                      )}

                      <div className="flex flex-col items-center rounded-2xl border border-slate-200 bg-slate-50 p-6 text-center">
                        {pixDados.qrCodeBase64 ? (
                          <img
                            src={`data:image/png;base64,${pixDados.qrCodeBase64}`}
                            alt="QR Code Pix Mercado Pago"
                            className="h-52 w-52 rounded-2xl border border-slate-200 bg-white p-2 shadow-xs"
                          />
                        ) : (
                          <div className="grid h-48 w-48 place-items-center rounded-2xl border-2 border-dashed border-emerald-300 bg-white text-emerald-700">
                            <div className="flex flex-col items-center gap-2 px-4">
                              <QrCode className="h-14 w-14" />
                              <span className="text-xs font-bold">
                                QR Code Pix (Preview)
                              </span>
                            </div>
                          </div>
                        )}

                        <p className="mt-4 text-sm font-extrabold text-slate-900">
                          Escaneie o QR Code no app do seu banco
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          Ou copie o código Pix Copia e Cola abaixo:
                        </p>

                        <div className="mt-4 flex w-full max-w-md items-center gap-2">
                          <input
                            type="text"
                            readOnly
                            value={pixDados.qrCode}
                            className="h-11 flex-1 truncate rounded-xl border border-slate-200 bg-white px-3 font-mono text-xs text-slate-700"
                          />
                          <button
                            type="button"
                            onClick={copiarCodigoPix}
                            className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-xl bg-slate-950 px-4 text-xs font-extrabold text-white transition hover:bg-blue-900"
                          >
                            {copiado ? (
                              <>
                                <Check className="h-4 w-4 text-emerald-400" />
                                Copiado
                              </>
                            ) : (
                              <>
                                <Copy className="h-4 w-4" />
                                Copiar
                              </>
                            )}
                          </button>
                        </div>
                      </div>

                      <div className="flex flex-col gap-3 sm:flex-row">
                        <Link
                          href="/minha-conta"
                          className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 text-sm font-extrabold text-white transition hover:bg-emerald-700"
                        >
                          <CheckCircle2 className="h-4 w-4" />
                          Já fiz o pagamento
                        </Link>
                        <button
                          type="button"
                          onClick={() => setPixDados(null)}
                          className="inline-flex h-12 items-center justify-center rounded-xl border border-slate-200 px-5 text-sm font-bold text-slate-600 transition hover:bg-slate-50"
                        >
                          Gerar novo código
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Fluxo CARTÃO RECORRENTE (PRO Mensal) */}
              {plano.metodo === "cartao_recorrente" && (
                <div className="mt-5">
                  {assinaturaSucesso ? (
                    <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center">
                      <CheckCircle2 className="mx-auto h-11 w-11 text-emerald-600" />
                      <h3 className="mt-3 text-lg font-extrabold text-emerald-950">
                        {assinaturaSucesso.mensagem}
                      </h3>
                      {assinaturaSucesso.modoTeste && (
                        <p className="mt-2 text-xs font-semibold text-emerald-800">
                          Modo de teste ativo (nenhuma cobrança real foi feita).
                        </p>
                      )}
                      <Link
                        href="/minha-conta"
                        className="mt-5 inline-flex h-12 items-center justify-center rounded-xl bg-emerald-600 px-6 text-sm font-extrabold text-white transition hover:bg-emerald-700"
                      >
                        Ir para Minha Conta
                      </Link>
                    </div>
                  ) : temMpPublicKey ? (
                    <div>
                      {brickCarregando && (
                        <div className="flex items-center justify-center gap-2 py-10 text-sm font-semibold text-slate-500">
                          <Loader2 className="h-5 w-5 animate-spin text-emerald-600" />
                          Carregando formulário seguro do Mercado Pago...
                        </div>
                      )}
                      <div id="mp-card-brick-container" />
                    </div>
                  ) : (
                    <form
                      onSubmit={handleAssinarCartaoPreview}
                      className="space-y-4"
                    >
                      <div className="rounded-2xl border border-blue-200 bg-blue-50/80 px-4 py-3 text-xs leading-5 text-blue-950">
                        <strong>Card Payment Brick pronto para ativar:</strong>{" "}
                        adicione <code>NEXT_PUBLIC_MERCADO_PAGO_PUBLIC_KEY</code>{" "}
                        e <code>MERCADO_PAGO_ACCESS_TOKEN</code> no{" "}
                        <code>.env.local</code> para renderizar o Brick oficial
                        do Mercado Pago. Abaixo você já pode testar o fluxo
                        completo da interface.
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-500">
                          Número do cartão
                        </label>
                        <input
                          type="text"
                          inputMode="numeric"
                          value={numeroCartao}
                          onChange={(e) =>
                            setNumeroCartao(formatarCartao(e.target.value))
                          }
                          placeholder="0000 0000 0000 0000"
                          className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 text-sm font-semibold text-slate-900 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
                        />
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-500">
                          Nome impresso no cartão
                        </label>
                        <input
                          type="text"
                          value={titularCartao}
                          onChange={(e) => setTitularCartao(e.target.value)}
                          placeholder="COMO ESTÁ NO CARTÃO"
                          className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 text-sm font-semibold uppercase text-slate-900 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-500">
                            Validade
                          </label>
                          <input
                            type="text"
                            inputMode="numeric"
                            value={validadeCartao}
                            onChange={(e) =>
                              setValidadeCartao(
                                formatarValidade(e.target.value)
                              )
                            }
                            placeholder="MM/AA"
                            className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 text-sm font-semibold text-slate-900 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
                          />
                        </div>
                        <div>
                          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-500">
                            CVV
                          </label>
                          <input
                            type="text"
                            inputMode="numeric"
                            maxLength={4}
                            value={cvvCartao}
                            onChange={(e) =>
                              setCvvCartao(e.target.value.replace(/\D/g, ""))
                            }
                            placeholder="123"
                            className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 text-sm font-semibold text-slate-900 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
                          />
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={carregando}
                        className="inline-flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-[linear-gradient(135deg,#00C985,#047857)] px-6 text-base font-extrabold text-white shadow-[0_16px_36px_rgba(5,150,105,0.28)] transition hover:-translate-y-0.5 disabled:opacity-60"
                      >
                        {carregando ? (
                          <>
                            <Loader2 className="h-5 w-5 animate-spin" />
                            Processando assinatura...
                          </>
                        ) : (
                          <>
                            <CreditCard className="h-5 w-5" />
                            Assinar {plano.precoFormatado}/mês
                          </>
                        )}
                      </button>
                    </form>
                  )}
                </div>
              )}
            </section>
          </div>

          {/* Coluna Direita: Resumo do Pedido */}
          <aside className="lg:sticky lg:top-24">
            <div
              key={plano.id}
              className="animate-[planCardSwitch_0.5s_cubic-bezier(0.22,1,0.36,1)] overflow-hidden rounded-[28px] bg-[radial-gradient(circle_at_90%_0%,rgba(0,201,133,0.30),transparent_40%),linear-gradient(155deg,#0D3674,#061D42)] p-6 text-white shadow-[0_30px_80px_rgba(11,45,99,0.26)] ring-1 ring-emerald-300/25"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-[0.14em] text-emerald-300">
                  <Crown className="h-4 w-4" />
                  Resumo do pedido
                </span>
                {plano.badge && (
                  <span className="rounded-full bg-emerald-500 px-3 py-1 text-[11px] font-extrabold text-white">
                    {plano.badge}
                  </span>
                )}
              </div>

              <h2 className="mt-4 text-2xl font-extrabold tracking-tight">
                {plano.nome}
              </h2>
              <p className="mt-1.5 text-sm leading-6 text-blue-100">
                {plano.subtitulo}
              </p>

              <div className="mt-5 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-sm font-bold text-blue-100">Total</span>
                  <div className="text-right">
                    <strong className="text-3xl font-extrabold tracking-tight text-white">
                      {plano.precoFormatado}
                    </strong>
                    <span className="block text-xs font-semibold text-blue-200">
                      {plano.periodo}
                    </span>
                    <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-extrabold text-emerald-200">
                      {plano.metodo === "cartao_recorrente" ? (
                        <><CreditCard className="h-3.5 w-3.5" /> Cartão de crédito recorrente</>
                      ) : (
                        <><QrCode className="h-3.5 w-3.5" /> Pix · pagamento único</>
                      )}
                    </span>
                  </div>
                </div>
                {plano.equivalenteMensal && (
                  <div className="mt-3 flex items-center justify-between border-t border-white/15 pt-3 text-xs font-bold text-emerald-300">
                    <span>{plano.equivalenteMensal}</span>
                    {plano.economia && <span>{plano.economia}</span>}
                  </div>
                )}
              </div>

              <ul className="mt-5 space-y-2.5 text-sm font-semibold text-blue-50">
                {plano.beneficios.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-7 border-t border-white/15 pt-5">
                <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-blue-200">Trocar de plano</p>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  {PLANO_ORDEM.map((id) => {
                    const item = PLANOS_CHECKOUT[id];
                    const ativo = id === planoId;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => trocarPlano(id)}
                        aria-pressed={ativo}
                        className={`rounded-xl border px-3 py-2.5 text-left transition ${ativo ? "border-emerald-300 bg-emerald-400/15 ring-1 ring-emerald-300/50" : "border-white/15 bg-white/5 hover:bg-white/10"}`}
                      >
                        <span className="block text-[11px] font-extrabold uppercase tracking-wide text-blue-100">
                          {id === "pro-anual" ? "PRO Anual" : id === "pro-semestral" ? "PRO Semestral" : id === "pro-mensal" ? "PRO Mensal" : "Reta Final"}
                        </span>
                        <span className="mt-0.5 block text-sm font-extrabold text-white">{item.precoFormatado}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-7 space-y-2.5 border-t border-white/15 pt-5 text-xs font-semibold text-blue-200">
                <div className="flex items-center gap-3 rounded-2xl border border-white/15 bg-white/10 px-3.5 py-3">
                  <img src="/images/mercado-pago-logo.svg" alt="Mercado Pago" className="h-11 w-11 shrink-0 rounded-xl bg-white object-contain p-1" />
                  <p className="flex items-start gap-1.5 leading-5">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
                    Pagamento processado com criptografia pelo Mercado Pago
                  </p>
                </div>
                <p className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 shrink-0 text-emerald-300" />
                  {plano.metodoLabel}
                </p>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
