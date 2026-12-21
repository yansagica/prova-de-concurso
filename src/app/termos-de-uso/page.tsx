import type { Metadata } from "next";
import { LegalPageLayout } from "@/components/layout/legal-page-layout";

export const metadata: Metadata = {
  title: "Termos de Uso",
  description:
    "Termos e condições de uso do portal Prova de Concurso: acesso gratuito, planos PRO, origem das questões e política de cancelamento.",
};

export default function TermosPage() {
  return (
    <LegalPageLayout
      badge="Regras da Plataforma"
      title="Termos de Uso"
      subtitle="Leia as condições que regem o uso dos simulados gratuitos, assinaturas PRO, Passe Reta Final e propriedade intelectual do Prova de Concurso."
      updatedAt="Dezembro de 2026"
      activeTab="termos"
      sections={[
        {
          title: "Objeto e independência editorial",
          content: (
            <>
              <p>
                O <strong>Prova de Concurso</strong> (<code>provadeconcurso.com.br</code>) é
                uma plataforma educacional independente voltada à realização de simulados
                cronometrados e treino para concursos públicos brasileiros.
              </p>
              <p>
                Não possuímos qualquer vínculo institucional, sociedade ou patrocínio com
                órgãos públicos ou bancas examinadoras citadas para fins de organização de
                provas (como FGV, Cebraspe, Vunesp, Cesgranrio, FCC, entre outras).
              </p>
            </>
          ),
        },
        {
          title: "Origem das questões e propriedade intelectual",
          content: (
            <>
              <p>
                Os enunciados e gabaritos oficiais utilizados nos simulados provêm de
                provas já aplicadas e publicadas oficialmente pelas bancas ou órgãos
                organizadores. Questões inéditas geradas com apoio de inteligência
                artificial são identificadas como inéditas e não são apresentadas como
                questões oficiais de nenhuma banca. Já os{" "}
                <strong>comentários explicativos</strong>, organização de filtros, layout,
                marca e código-fonte da plataforma constituem propriedade intelectual
                exclusiva do Prova de Concurso.
              </p>
              <p>
                É proibida a cópia automatizada (scraping), redistribuição comercial ou
                reprodução em massa dos comentários didáticos sem autorização prévia por
                escrito.
              </p>
              <p>
                Titulares de direitos que identifiquem conteúdo publicado sem a devida
                autorização podem solicitar análise e remoção pelo canal de contato da
                plataforma, indicando a URL do conteúdo e a comprovação da titularidade.
              </p>
            </>
          ),
        },
        {
          title: "Modalidades de acesso (Grátis, PRO e Passe Reta Final)",
          content: (
            <ul className="list-disc space-y-2 pl-5">
              <li>
                <strong className="text-slate-800">Plano Grátis:</strong> oferece cota
                diária gratuita de questões (10 questões por dia) com gabarito oficial
                simples e exibição de anúncios publicitários.
              </li>
              <li>
                <strong className="text-slate-800">Assinatura PRO (Mensal ou Anual):</strong>{" "}
                libera simulados ilimitados, comentários alternativa por alternativa,
                Caderno Automático de Erros e navegação sem anúncios. A conta é de uso
                pessoal e intransferível.
              </li>
              <li>
                <strong className="text-slate-800">Passe Reta Final (90 Dias via Pix):</strong>{" "}
                acesso pré-pago por 90 dias corridos, sem renovação automática e sem
                cobranças recorrentes ao final do período.
              </li>
            </ul>
          ),
        },
        {
          title: "Cancelamento e direito de arrependimento",
          content: (
            <p>
              Assinaturas recorrentes podem ser canceladas a qualquer momento antes da
              próxima cobrança diretamente na conta do usuário, sem multa contratual. Para
              primeiras compras online, aplica-se o direito de arrependimento em até{" "}
              <strong>7 (sete) dias corridos</strong> após a confirmação do pagamento,
              conforme o Art. 49 do Código de Defesa do Consumidor, mediante solicitação
              para{" "}
              <a
                href="mailto:contato@provadeconcurso.com.br"
                className="font-semibold text-blue-700 hover:underline"
              >
                contato@provadeconcurso.com.br
              </a>
              .
            </p>
          ),
        },
        {
          title: "Reajustes e alterações de preço",
          content: (
            <p>
              Os valores dos planos e passes podem ser reajustados ou atualizados a
              qualquer momento para novas contratações. Para assinaturas recorrentes já
              ativas, o valor contratado é mantido durante o ciclo vigente e eventuais
              alterações para renovações futuras serão comunicadas previamente ao usuário.
            </p>
          ),
        },
        {
          title: "Atualizações legislativas e isenção de responsabilidade",
          content: (
            <p>
              Embora revisemos continuamente o acervo e disponibilizemos botão para reporte
              de questões desatualizadas, a legislação e a jurisprudência brasileiras sofrem
              alterações constantes. O treinamento no portal é uma ferramenta auxiliar de
              estudo e não garante aprovação em concursos públicos específicos.
            </p>
          ),
        },
      ]}
    />
  );
}
