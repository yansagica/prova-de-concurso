import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sobre o Portal",
};

export default function SobrePage() {
  return (
    <div className="mx-auto max-w-3xl space-y-4 px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-extrabold text-slate-900">
        Sobre o Prova de Concurso
      </h1>
      <p className="text-sm leading-relaxed text-slate-600">
        O Prova de Concurso (provadeconcurso.com.br) é uma plataforma independente
        focada em oferecer simulados cronometrados com questões reais de concursos públicos
        brasileiros, sem fricção de cadastro para começar a estudar.
      </p>
      <p className="text-sm leading-relaxed text-slate-600">
        Nosso objetivo é tornar o treino diário acessível e direto ao ponto, combinando
        acesso gratuito apoiado por publicidade com planos acessíveis para recursos
        avançados de revisão e gabaritos comentados.
      </p>
    </div>
  );
}
