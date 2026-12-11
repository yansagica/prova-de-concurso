import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { SIMULADOS_CATALOGO, getSimuladoBySlug } from "@/data/mock-simulados";
import { SimuladoPlayer } from "@/components/simulado/simulado-player";

export function generateStaticParams() {
  return SIMULADOS_CATALOGO.map((s) => ({
    slug: s.slug,
  }));
}

interface SimuladoPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: SimuladoPageProps): Promise<Metadata> {
  const { slug } = await params;
  const simulado = getSimuladoBySlug(slug);
  if (!simulado) return { title: "Simulado não encontrado" };

  return {
    title: simulado.titulo,
    description: simulado.subtitulo,
  };
}

export default async function SimuladoPage({ params }: SimuladoPageProps) {
  const { slug } = await params;
  const simulado = getSimuladoBySlug(slug);

  if (!simulado) {
    notFound();
  }

  return <SimuladoPlayer simulado={simulado} />;
}
