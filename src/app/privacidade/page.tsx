import type { Metadata } from "next";
import Link from "next/link";

import { Logo } from "@/components/brand/Logo";
import { ArrowRight } from "@/components/ui/Icons";
import { CONTACT, SITE } from "@/data/site";

export const metadata: Metadata = {
  title: "Política de privacidade",
  description: `Como o ${SITE.name} trata os dados enviados pelo formulário de agendamento, em conformidade com a LGPD.`,
  alternates: { canonical: "/privacidade" },
};

const SECTIONS = [
  {
    t: "1. Quem somos",
    p: [
      `Este site (${SITE.name}) é um projeto educativo sobre dopamina, neurociência e comportamento, que também recebe solicitações de agendamento de consultas.`,
      "Responsável pelo tratamento dos dados: [INSERIR NOME OU RAZÃO SOCIAL] — [INSERIR CPF/CNPJ].",
    ],
  },
  {
    t: "2. Quais dados coletamos",
    p: [
      "Somente o que você informa no formulário de agendamento: nome, telefone/WhatsApp, e-mail, data e horário de preferência, tipo de atendimento e, se quiser, o motivo do contato.",
      "O site não usa cookies de publicidade nem ferramentas de rastreamento de terceiros.",
    ],
  },
  {
    t: "3. Para que usamos",
    p: [
      "Para responder à sua solicitação, verificar a disponibilidade da agenda e confirmar — ou reagendar — o atendimento. Os dados não são vendidos nem compartilhados para fins de marketing.",
      "Base legal: consentimento (art. 7º, I, da LGPD) e procedimentos preliminares à prestação de serviço (art. 7º, V).",
    ],
  },
  {
    t: "4. Dados de saúde",
    p: [
      "O campo “motivo do contato” é opcional. Evite incluir informações clínicas detalhadas: elas podem ser tratadas com mais segurança durante o atendimento.",
      "Quando houver dados sensíveis, eles são tratados apenas para a finalidade informada, conforme o art. 11 da LGPD.",
    ],
  },
  {
    t: "5. Armazenamento e prazo",
    p: [
      "As solicitações são encaminhadas ao sistema de agenda ou atendimento do responsável e guardadas pelo tempo necessário para o contato e para obrigações legais.",
      "Prazo de retenção: [INSERIR PRAZO].",
    ],
  },
  {
    t: "6. Seus direitos",
    p: [
      "Você pode pedir a qualquer momento: confirmação e acesso aos dados, correção, anonimização ou exclusão, informação sobre compartilhamento e revogação do consentimento (art. 18 da LGPD).",
      `Para exercer esses direitos, escreva para ${CONTACT.emailLabel}.`,
    ],
  },
  {
    t: "7. Conteúdo educativo",
    p: [
      "As informações deste site têm finalidade exclusivamente educativa e não substituem avaliação, diagnóstico ou tratamento por profissional de saúde.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <main className="pv" id="conteudo">
      <header className="pv__bar container">
        <Link href="/" aria-label={`${SITE.name} — início`}>
          <Logo />
        </Link>
        <Link href="/" className="link-arrow">
          Voltar ao site <ArrowRight width={16} height={16} />
        </Link>
      </header>

      <article className="container pv__body">
        <p className="eyebrow">Documento</p>
        <h1 className="pv__title">Política de privacidade</h1>
        <p className="lead">
          Transparência sobre os dados enviados pelo formulário de agendamento, de acordo com a Lei Geral de Proteção de
          Dados (Lei nº 13.709/2018).
        </p>
        <p className="mono pv__updated">Última atualização: [INSERIR DATA]</p>

        {SECTIONS.map((s) => (
          <section key={s.t} className="pv__sec">
            <h2>{s.t}</h2>
            {s.p.map((x) => (
              <p key={x}>{x}</p>
            ))}
          </section>
        ))}
      </article>
    </main>
  );
}
