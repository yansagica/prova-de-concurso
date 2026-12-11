import { createHash } from "crypto";

/**
 * Normaliza o enunciado para detectar questões duplicadas entre cadernos ou reimportações.
 */
export function normalizarEnunciado(enunciado: string): string {
  return enunciado
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

export function gerarHashEnunciado(enunciado: string): string {
  const normalizado = normalizarEnunciado(enunciado);
  return createHash("sha256").update(normalizado, "utf8").digest("hex");
}
