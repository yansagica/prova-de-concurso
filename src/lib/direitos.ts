import type {
  FonteProva,
  StatusDireitos,
  TratamentoMidia,
  TratamentoTextoApoio,
} from "@/types/database";

export const STATUS_DIREITOS_PUBLICAVEIS: StatusDireitos[] = [
  "oficial_banca",
  "dominio_publico",
  "terceiro_autorizado",
];

export function isFonteProva(value: string): value is FonteProva {
  return value === "oficial_banca" || value === "oficial_orgao";
}

export function isStatusDireitos(value: string): value is StatusDireitos {
  return [
    "pendente",
    "oficial_banca",
    "dominio_publico",
    "terceiro_autorizado",
    "terceiro_revisar",
  ].includes(value);
}

export function isTratamentoTextoApoio(
  value: string
): value is TratamentoTextoApoio {
  return [
    "pendente",
    "integral",
    "resumido",
    "substituido",
    "so_referencia",
  ].includes(value);
}

export function isTratamentoMidia(value: string): value is TratamentoMidia {
  return [
    "pendente",
    "integral",
    "redesenhado",
    "substituido",
    "so_referencia",
  ].includes(value);
}

export function direitosPublicaveis(
  status: StatusDireitos | null | undefined,
  tratamento: string | null | undefined
): boolean {
  return Boolean(
    status &&
      STATUS_DIREITOS_PUBLICAVEIS.includes(status) &&
      tratamento &&
      tratamento !== "pendente"
  );
}

export function urlHttpsValida(value: string): boolean {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}
