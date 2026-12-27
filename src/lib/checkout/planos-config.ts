export type PlanoCheckoutId =
  | "pro-mensal"
  | "pro-semestral"
  | "pro-anual"
  | "reta-final";

export type MetodoPagamento = "cartao_recorrente" | "pix";

export interface PlanoCheckoutConfig {
  id: PlanoCheckoutId;
  nome: string;
  subtitulo: string;
  badge?: string;
  precoNumero: number;
  precoFormatado: string;
  periodo: string;
  equivalenteMensal?: string;
  economia?: string;
  metodo: MetodoPagamento;
  metodoLabel: string;
  duracaoDias: number;
  planoBanco: "pro" | "reta_final";
  beneficios: string[];
}

export const PLANOS_CHECKOUT: Record<PlanoCheckoutId, PlanoCheckoutConfig> = {
  "pro-mensal": {
    id: "pro-mensal",
    nome: "Questão Concurso PRO Mensal",
    subtitulo: "Assinatura mensal recorrente no cartão de crédito.",
    precoNumero: 19.9,
    precoFormatado: "R$ 19,90",
    periodo: "por mês",
    metodo: "cartao_recorrente",
    metodoLabel: "Cartão de crédito (recorrente)",
    duracaoDias: 30,
    planoBanco: "pro",
    beneficios: [
      "Questões ilimitadas todos os dias",
      "Comentário alternativa por alternativa",
      "Caderno automático de erros",
      "Desempenho por disciplina e assunto",
      "Sem anúncios · cancele quando quiser",
    ],
  },
  "pro-semestral": {
    id: "pro-semestral",
    nome: "Questão Concurso PRO Semestral",
    subtitulo: "6 meses de acesso PRO completo em pagamento único no Pix.",
    badge: "Economize 17%",
    precoNumero: 99,
    precoFormatado: "R$ 99,00",
    periodo: "por 6 meses",
    equivalenteMensal: "Equivale a R$ 16,50/mês",
    economia: "Economia de R$ 20,40",
    metodo: "pix",
    metodoLabel: "Pix pré-pago (aprovação imediata)",
    duracaoDias: 180,
    planoBanco: "pro",
    beneficios: [
      "Questões ilimitadas por 6 meses",
      "Comentário alternativa por alternativa",
      "Caderno automático de erros",
      "Desempenho por disciplina e assunto",
      "Sem anúncios e sem renovação surpresa",
    ],
  },
  "pro-anual": {
    id: "pro-anual",
    nome: "Questão Concurso PRO Anual",
    subtitulo: "12 meses de acesso PRO completo com o menor custo mensal.",
    badge: "Mais vantajoso · -25%",
    precoNumero: 179,
    precoFormatado: "R$ 179,00",
    periodo: "por 12 meses",
    equivalenteMensal: "Equivale a R$ 14,92/mês",
    economia: "Economia de R$ 59,80",
    metodo: "pix",
    metodoLabel: "Pix pré-pago (aprovação imediata)",
    duracaoDias: 365,
    planoBanco: "pro",
    beneficios: [
      "Questões ilimitadas por 12 meses",
      "Comentário alternativa por alternativa",
      "Caderno automático de erros",
      "Desempenho por disciplina e assunto",
      "Sem anúncios e sem renovação surpresa",
    ],
  },
  "reta-final": {
    id: "reta-final",
    nome: "Passe Reta Final",
    subtitulo: "90 dias de acesso PRO em pagamento único no Pix.",
    badge: "Ideal para 1 edital",
    precoNumero: 44.9,
    precoFormatado: "R$ 44,90",
    periodo: "pagamento único (90 dias)",
    equivalenteMensal: "Equivale a R$ 14,97/mês",
    metodo: "pix",
    metodoLabel: "Pix pagamento único (sem renovação)",
    duracaoDias: 90,
    planoBanco: "reta_final",
    beneficios: [
      "Todos os recursos PRO por 90 dias",
      "Comentário alternativa por alternativa",
      "Caderno automático de erros",
      "Sem cartão de crédito",
      "Sem renovação automática",
    ],
  },
};

export function resolverPlanoCheckout(valor?: string | null): PlanoCheckoutId {
  if (valor && valor in PLANOS_CHECKOUT) {
    return valor as PlanoCheckoutId;
  }
  return "pro-anual";
}
