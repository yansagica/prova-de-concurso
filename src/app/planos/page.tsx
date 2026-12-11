import type { Metadata } from "next";
import { PlanosView } from "@/components/planos/planos-view";

export const metadata: Metadata = {
  title: "Planos Free, Passe Reta Final e PRO",
  description:
    "Treine grátis todos os dias ou desbloqueie simulados ilimitados, gabarito comentado e caderno de erros.",
};

export default function PlanosPage() {
  return <PlanosView />;
}
