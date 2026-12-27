import type { Metadata } from "next";
import { PortalHome } from "@/components/home/portal-home";

export const metadata: Metadata = {
  title: "Simulados Online Gratuitos | Questão Concurso",
  description:
    "Escolha a banca, resolva simulados no cronômetro e confira o gabarito oficial.",
};

export default function SimuladosPage() {
  return <PortalHome />;
}
