import type { Metadata } from "next";
import { LegalPageLayout } from "@/components/layout/legal-page-layout";

export const metadata: Metadata = {
  title: "Política de Cookies",
  description:
    "Saiba como o Prova de Concurso utiliza cookies essenciais, de medição e de publicidade (Google AdSense) e como gerenciar suas preferências.",
};

export default function PoliticaCookiesPage() {
  return (
    <LegalPageLayout
      badge="Transparência & LGPD"
      title="Política de Cookies"
      subtitle="Explicamos de forma clara quais cookies e armazenamentos locais utilizamos no Prova de Concurso para manter os simulados rápidos, gratuitos e seguros."
      updatedAt="Dezembro de 2026"
      activeTab="cookies"
      sections={[
        {
          title: "O que são cookies e armazenamento local",
          content: (
            <>
              <p>
                Cookies são pequenos arquivos de texto salvos no seu navegador quando você
                acessa um site. Além deles, podemos utilizar o armazenamento local do
                navegador (<code>localStorage</code>) para lembrar temporariamente suas
                respostas marcadas e o andamento do simulado mesmo quando você estuda sem
                criar conta.
              </p>
            </>
          ),
        },
        {
          title: "Categorias de cookies que utilizamos",
          content: (
            <>
              <ul className="list-disc space-y-2 pl-5">
                <li>
                  <strong className="text-slate-800">Cookies Essenciais:</strong>{" "}
                  necessários para manter sua sessão autenticada (quando você faz login),
                  aplicar preferências básicas e controlar a cota diária gratuita de
                  questões.
                </li>
                <li>
                  <strong className="text-slate-800">Cookies de Análise e Desempenho:</strong>{" "}
                  ajudam a medir de forma agregada e anônima quantos alunos acessam cada
                  simulado, tempo de carregamento e eventuais falhas técnicas para
                  melhorarmos a plataforma.
                </li>
                <li>
                  <strong className="text-slate-800">Cookies de Publicidade (Google AdSense):</strong>{" "}
                  exibidos exclusivamente aos usuários do Plano Grátis para viabilizar o
                  acesso sem custo ao portal.
                </li>
              </ul>
            </>
          ),
        },
        {
          title: "Publicidade de terceiros e Google AdSense",
          content: (
            <>
              <p>
                O Google, como fornecedor terceirizado, utiliza cookies (incluindo o cookie
                DART e identificadores do Google AdSense) para veicular anúncios com base
                nas visitas anteriores dos usuários ao <strong>provadeconcurso.com.br</strong>{" "}
                ou a outros sites na internet.
              </p>
              <p>
                Assinantes dos planos <strong>PRO</strong> ou{" "}
                <strong>Passe Reta Final</strong> navegam em ambiente 100% livre de blocos
                publicitários do AdSense.
              </p>
              <p>
                Você pode desativar a personalização de anúncios a qualquer momento
                acessando as{" "}
                <a
                  href="https://adssettings.google.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-blue-700 hover:underline"
                >
                  Configurações de Anúncios do Google
                </a>{" "}
                ou o portal{" "}
                <a
                  href="https://www.aboutads.info"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-blue-700 hover:underline"
                >
                  aboutads.info
                </a>
                .
              </p>
            </>
          ),
        },
        {
          title: "Como gerenciar ou bloquear cookies no navegador",
          content: (
            <>
              <p>
                Você pode apagar ou bloquear cookies diretamente nas configurações de
                privacidade do seu navegador (Google Chrome, Microsoft Edge, Safari ou
                Mozilla Firefox). Caso opte por bloquear cookies essenciais, recursos como
                manter o login conectado e salvar o histórico da conta podem deixar de
                funcionar corretamente.
              </p>
            </>
          ),
        },
        {
          title: "Contato",
          content: (
            <p>
              Em caso de dúvidas sobre esta Política de Cookies, entre em contato pelo
              e-mail{" "}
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
      ]}
    />
  );
}
