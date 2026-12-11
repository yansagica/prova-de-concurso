export interface ValidarComentarioInput {
  tipo: "multipla_escolha" | "certo_errado";
  gabarito: string;
  anulada?: boolean;
  comentario: string | null | undefined;
}

/**
 * Detecta se o texto do comentário gerado pela IA contradiz o gabarito oficial da banca.
 * Pode ser usado tanto no servidor (Node) quanto na interface (Client Component).
 */
export function detectarConflitoComentario(
  input: ValidarComentarioInput
): boolean {
  if (input.anulada || !input.comentario) {
    return false;
  }

  const texto = input.comentario.trim();
  if (!texto) return false;

  const gab = input.gabarito.trim().toUpperCase();

  if (input.tipo === "certo_errado") {
    if (gab === "E") {
      return (
        /^certo[\s.!,:;-]/i.test(texto) ||
        /^(o\s+)?(item|afirmativa|assertiva|enunciado)\s+(est[aá]\s+|e\s+|é\s+)?(certo|correto|correta|verdadeiro|verdadeira)\b/i.test(
          texto
        ) ||
        /\bo\s+item\s+est[aá]\s+(certo|correto)\b/i.test(texto) ||
        /\bgabarito\s*[:=-]?\s*(certo|c)\b/i.test(texto) ||
        /\bportanto,?\s+(o\s+item\s+est[aá]\s+)?(certo|correto)\b/i.test(texto)
      );
    }

    if (gab === "C") {
      return (
        /^errado[\s.!,:;-]/i.test(texto) ||
        /^(o\s+)?(item|afirmativa|assertiva|enunciado)\s+(est[aá]\s+|e\s+|é\s+)?(errado|incorreto|incorreta|falso|falsa)\b/i.test(
          texto
        ) ||
        /\bo\s+item\s+est[aá]\s+(errado|incorreto)\b/i.test(texto) ||
        /\bgabarito\s*[:=-]?\s*(errado|e)\b/i.test(texto) ||
        /\bportanto,?\s+(o\s+item\s+est[aá]\s+)?(errado|incorreto)\b/i.test(
          texto
        )
      );
    }
  }

  if (input.tipo === "multipla_escolha" && /^[A-E]$/.test(gab)) {
    const match = texto.match(
      /(?:gabarito|alternativa\s+correta|resposta\s+correta|op[cç][aã]o\s+correta)\s*(?:[:=-]|\s+[eé]\s*(?:a\s*)?)?\s*(?:letra\s*)?([A-E])\b/i
    );
    if (match && match[1].toUpperCase() !== gab) {
      return true;
    }
  }

  return false;
}
