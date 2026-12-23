/**
 * Pedido de agendamento: validação do formulário e texto da mensagem.
 *
 * O site não guarda nem recebe os dados. Ao enviar, o WhatsApp do visitante
 * abre com a mensagem pronta, e data e horário são combinados na conversa.
 */

export const SERVICE_TYPES = [
  { value: "online", label: "Consulta online" },
  { value: "orientacao", label: "Primeira conversa de orientação" },
] as const;

export type ServiceType = (typeof SERVICE_TYPES)[number]["value"];

export interface BookingRequest {
  name: string;
  phone: string;
  type: ServiceType | "";
  reason: string;
  consent: boolean;
}

export type BookingErrors = Partial<Record<keyof BookingRequest, string>>;

export const EMPTY_BOOKING: BookingRequest = {
  name: "",
  phone: "",
  type: "",
  reason: "",
  consent: false,
};

const onlyDigits = (v: string) => v.replace(/\D/g, "");

/** Máscara (11) 99999-9999 enquanto digita. */
export function maskPhone(v: string) {
  const d = onlyDigits(v).replace(/^55(?=\d{10,11}$)/, "").slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : "";
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

export function validateBooking(b: BookingRequest): BookingErrors {
  const e: BookingErrors = {};
  const name = b.name.trim();
  if (name.length < 3 || name.split(/\s+/).length < 2) e.name = "Informe nome e sobrenome.";
  else if (name.length > 120) e.name = "Nome muito longo.";

  const phone = onlyDigits(b.phone);
  if (phone.length < 10 || phone.length > 13) e.phone = "Informe um telefone com DDD.";

  if (!SERVICE_TYPES.some((s) => s.value === b.type)) e.type = "Escolha o tipo de atendimento.";
  if (b.reason.length > 800) e.reason = "Use no máximo 800 caracteres.";
  if (!b.consent) e.consent = "É preciso concordar para continuar.";
  return e;
}

export function serviceLabel(v: string) {
  return SERVICE_TYPES.find((s) => s.value === v)?.label ?? v;
}

/** Mensagem que já vai escrita no WhatsApp. */
export function bookingMessage(b: BookingRequest) {
  return [
    "Olá! Vim pelo site e quero agendar um atendimento.",
    `Nome: ${b.name.trim()}`,
    `Telefone: ${b.phone}`,
    `Atendimento: ${serviceLabel(b.type)}`,
    b.reason.trim() ? `Motivo: ${b.reason.trim()}` : null,
  ]
    .filter(Boolean)
    .join("\n");
}
