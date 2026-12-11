import type { Metadata } from "next";
import Link from "next/link";
import { LegalPageLayout } from "@/components/layout/legal-page-layout";

export const metadata: Metadata = {
  title: "Política de Privacidade",
  description:
    "Política de Privacidade do Prova de Concurso em conformidade com a Lei Geral de Proteção de Dados (LGPD - Lei nº 13.709/2018).",
};

export default function PrivacidadePage() {
  return (
    <LegalPageLayout
      badge="LGPD • Lei nº 13.709/2018"
      title="Política de Privacidade"
      subtitle="Seu estudo é privado. Veja quais dados tratamos, por que coletamos e como exercer seus direitos como titular no Prova de Concurso."
      updatedAt="Dezembro de 2026"
      activeTab="privacidade"
      sections={[
        {
          title: "Controlador e compromisso com a privacidade",
          content: (
            <p>
              O portal <strong>Prova de Concurso</strong> (<code>provadeconcurso.com.br</code>)
              respeita a sua privacidade e trata dados pessoais em conformidade com a Lei
              Geral de Proteção de Dados Pessoais (LGPD — Lei nº 13.709/2018) e demais
              normas brasileiras aplicáveis.
            </p>
          ),
        },
        {
          title: "Quais dados coletamos e em que momento",
          content: (
            <>
              <ul className="list-disc space-y-2 pl-5">
                <li>
                  <strong className="text-slate-800">Uso sem cadastro (Plano Grátis):</strong>{" "}
                  você pode resolver simulados gratuitos sem informar nome ou e-mail.
                  Nesse modo, tratamos apenas dados técnicos anônimos de navegação (como
                  tipo de navegador, páginas acessadas e controle de cota diária) e
                  armazenamento local no próprio dispositivo.
                </li>
                <li>
                  <strong className="text-slate-800">Conta de usuário (Grátis ou PRO):</strong>{" "}
                  ao criar uma conta por e-mail ou login social (Google), coletamos seu{" "}
                  <strong>nome</strong>, <strong>endereço de e-mail</strong> e{" "}
                  <strong>registros de desempenho</strong> (questões respondidas, acertos
                  e erros) para viabilizar o histórico de evolução e o Caderno de Erros.
                </li>
                <li>
                  <strong className="text-slate-800">Pagamentos:</strong> transações via
                  Pix ou cartão de crédito são processadas diretamente por intermediadores
                  de pagamento certificados. Nós não armazenamos números completos de cartão
                  de crédito nem códigos de segurança (CVV) em nossos servidores.
                </li>
              </ul>
            </>
          ),
        },
        {
          title: "Finalidade e base legal do tratamento",
          content: (
            <ul className="list-disc space-y-2 pl-5">
              <li>
                Execução dos serviços solicitados (liberação de simulados, comentários,
                Caderno de Erros e acesso ao plano contratado).
              </li>
              <li>
                Prevenção a fraudes, abuso automatizado de requisições e segurança da
                plataforma.
              </li>
              <li>
                Cumprimento de obrigações legais e fiscais quando houver contratação de
                planos pagos.
              </li>
              <li>
                Exibição de anúncios do Google AdSense no Plano Grátis, conforme detalhado
                em nossa{" "}
                <Link
                  href="/politica-de-cookies"
                  className="font-semibold text-blue-700 hover:underline"
                >
                  Política de Cookies
                </Link>
                .
              </li>
            </ul>
          ),
        },
        {
          title: "Compartilhamento com terceiros",
          content: (
            <p>
              Não vendemos, alugamos ou comercializamos seus dados pessoais. O
              compartilhamento ocorre estritamente com provedores essenciais de
              infraestrutura em nuvem, banco de dados/autenticação, análise de tráfego,
              processamento de pagamentos e rede de publicidade (Google AdSense no plano
              gratuito).
            </p>
          ),
        },
        {
          title: "Seus direitos como titular (Art. 18 da LGPD)",
          content: (
            <>
              <p>
                Você pode solicitar a qualquer momento: confirmação da existência de
                tratamento, acesso aos seus dados, correção de informações incompletas,
                anonimização ou exclusão definitiva da sua conta e do histórico associado.
              </p>
              <p>
                Para exercer qualquer direito ou esclarecer dúvidas, escreva para{" "}
                <a
                  href="mailto:contato@provadeconcurso.com.br"
                  className="font-semibold text-blue-700 hover:underline"
                >
                  contato@provadeconcurso.com.br
                </a>
                .
              </p>
            </>
          ),
        },
      ]}
    />
  );
}
