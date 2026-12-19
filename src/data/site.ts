/**
 * Dados institucionais.
 *
 * ⚠ Os contatos ainda não foram fornecidos. Preencha os campos abaixo
 * (somente dígitos, com DDI 55 + DDD) e o site inteiro passa a usá-los:
 * cabeçalho, menu, contato, rodapé, botão flutuante e agendamento.
 * Enquanto estiverem vazios, os links levam ao formulário de agendamento
 * e o texto exibe o marcador [INSERIR …] — nada de número inventado.
 */
export const SITE = {
  name: "GV Nutrition",
  tagline: "Nutrição individual",
  /** Bio do Instagram: "Seu prato + seu cérebro". */
  slogan: "Seu prato + seu cérebro",
  url: "https://gv-nutrition.vercel.app", // domínio do link da bio do Instagram (usado no SEO)
  instagram: "https://www.instagram.com/gvnutrition_/",
  instagramHandle: "@gvnutrition_",

  /** Ex.: "5511999998888" */
  whatsapp: "",
  /** Ex.: "551133334444" */
  phone: "",
  /** Ex.: "contato@seudominio.com.br" */
  email: "",

  whatsappMessage: "Olá! Acessei o site e gostaria de obter mais informações sobre os serviços e atendimentos.",
} as const;

export const NAV = [
  { href: "#inicio", label: "Início" },
  { href: "#dopamina", label: "A Dopamina" },
  { href: "#cerebro", label: "O Cérebro" },
  { href: "#mapa", label: "Mapa Mental" },
  { href: "#sinapse", label: "Funcionamento Neural" },
  { href: "#comportamento", label: "Comportamento" },
  { href: "#conhecimento", label: "Conhecimento" },
  { href: "#contato", label: "Contato" },
] as const;

const digits = (v: string) => v.replace(/\D/g, "");

export const hasWhatsApp = digits(SITE.whatsapp).length >= 12;
export const hasPhone = digits(SITE.phone).length >= 12;
export const hasEmail = /.+@.+\..+/.test(SITE.email);

/** Formata "5511999998888" como "(11) 99999-8888". */
function formatBR(raw: string) {
  const d = digits(raw).replace(/^55/, "");
  if (d.length === 11) return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  if (d.length === 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return raw;
}

export const CONTACT = {
  whatsappLabel: hasWhatsApp ? formatBR(SITE.whatsapp) : "[INSERIR NÚMERO]",
  phoneLabel: hasPhone ? formatBR(SITE.phone) : "[INSERIR NÚMERO]",
  emailLabel: hasEmail ? SITE.email : "[INSERIR E-MAIL]",
  phoneHref: hasPhone ? `tel:+${digits(SITE.phone)}` : "#agendar",
  emailHref: hasEmail ? `mailto:${SITE.email}` : "#agendar",
};

/**
 * Link do WhatsApp no formato https://wa.me/55DDDNUMERO?text=…
 * Sem número configurado, devolve a âncora do formulário de agendamento.
 */
export function waLink(text: string = SITE.whatsappMessage) {
  if (!hasWhatsApp) return "#agendar";
  return `https://wa.me/${digits(SITE.whatsapp)}?text=${encodeURIComponent(text)}`;
}

/** Props de <a> para links externos — só abre nova aba quando há destino real. */
export function externalProps(href: string) {
  return href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {};
}
