/**
 * Solicitação de agendamento — validação compartilhada entre o formulário
 * (cliente) e a rota /api/agendamento (servidor).
 *
 * Importante: isto é uma SOLICITAÇÃO. O horário só é confirmado quando a
 * equipe responde ou quando uma agenda real (ex.: Google Calendar) for
 * integrada — veja `toCalendarEvent` e o LEIA-ME.
 */

export const SERVICE_TYPES = [
  { value: "presencial", label: "Consulta presencial" },
  { value: "online", label: "Consulta online" },
  { value: "orientacao", label: "Primeira conversa de orientação" },
] as const;

export const TIME_SLOTS = ["08:00", "09:00", "10:00", "11:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00"] as const;

export type ServiceType = (typeof SERVICE_TYPES)[number]["value"];

export interface BookingRequest {
  name: string;
  phone: string;
  email: string;
  date: string; // AAAA-MM-DD
  time: string; // HH:MM
  type: ServiceType | "";
  reason: string;
  consent: boolean;
  /** honeypot — precisa chegar vazio */
  company?: string;
}

export type BookingErrors = Partial<Record<keyof BookingRequest, string>>;

export const EMPTY_BOOKING: BookingRequest = {
  name: "",
  phone: "",
  email: "",
  date: "",
  time: "",
  type: "",
  reason: "",
  consent: false,
  company: "",
};

const onlyDigits = (v: string) => v.replace(/\D/g, "");

/** Data local de hoje no formato AAAA-MM-DD. */
export function todayISO(now = new Date()) {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function maxDateISO(days = 180, now = new Date()) {
  const d = new Date(now);
  d.setDate(d.getDate() + days);
  return todayISO(d);
}

/** Máscara (11) 99999-9999 enquanto digita. */
export function maskPhone(v: string) {
  const d = onlyDigits(v).replace(/^55(?=\d{10,11}$)/, "").slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : "";
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

export function validateBooking(b: BookingRequest, now = new Date()): BookingErrors {
  const e: BookingErrors = {};
  const name = b.name.trim();
  if (name.length < 3 || name.split(/\s+/).length < 2) e.name = "Informe nome e sobrenome.";
  else if (name.length > 120) e.name = "Nome muito longo.";

  const phone = onlyDigits(b.phone);
  if (phone.length < 10 || phone.length > 13) e.phone = "Informe um telefone com DDD.";

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(b.email.trim())) e.email = "Informe um e-mail válido.";

  if (!/^\d{4}-\d{2}-\d{2}$/.test(b.date)) e.date = "Escolha uma data.";
  else if (b.date < todayISO(now)) e.date = "Escolha uma data a partir de hoje.";
  else if (b.date > maxDateISO(180, now)) e.date = "Escolha uma data nos próximos 6 meses.";

  if (!(TIME_SLOTS as readonly string[]).includes(b.time)) e.time = "Escolha um horário.";
  if (!SERVICE_TYPES.some((s) => s.value === b.type)) e.type = "Escolha o tipo de atendimento.";
  if (b.reason.length > 800) e.reason = "Use no máximo 800 caracteres.";
  if (!b.consent) e.consent = "É preciso concordar para enviarmos sua solicitação.";
  return e;
}

export function serviceLabel(v: string) {
  return SERVICE_TYPES.find((s) => s.value === v)?.label ?? v;
}

export function formatDateBR(iso: string) {
  const [y, m, d] = iso.split("-");
  return d && m && y ? `${d}/${m}/${y}` : iso;
}

/** Texto pronto para enviar a solicitação também pelo WhatsApp. */
export function bookingMessage(b: BookingRequest, protocol?: string) {
  return [
    "Olá! Acessei o site e gostaria de solicitar um agendamento.",
    protocol ? `Protocolo: ${protocol}` : null,
    `Nome: ${b.name.trim()}`,
    `Data desejada: ${formatDateBR(b.date)} às ${b.time}`,
    `Tipo: ${serviceLabel(b.type)}`,
    b.reason.trim() ? `Motivo: ${b.reason.trim()}` : null,
  ]
    .filter(Boolean)
    .join("\n");
}

/**
 * Estrutura pronta para uma futura integração com o Google Calendar
 * (events.insert) — ou qualquer agenda que aceite início/fim em ISO.
 * Fuso padrão: America/Sao_Paulo. Duração padrão: 50 minutos.
 */
export function toCalendarEvent(b: BookingRequest, minutes = 50, timeZone = "America/Sao_Paulo") {
  const [h, m] = b.time.split(":").map(Number);
  const end = `${String(h + Math.floor((m + minutes) / 60)).padStart(2, "0")}:${String((m + minutes) % 60).padStart(2, "0")}`;
  return {
    summary: `Solicitação · ${serviceLabel(b.type)} · ${b.name.trim()}`,
    description: [`Telefone: ${b.phone}`, `E-mail: ${b.email}`, b.reason ? `Motivo: ${b.reason}` : ""].filter(Boolean).join("\n"),
    start: { dateTime: `${b.date}T${b.time}:00`, timeZone },
    end: { dateTime: `${b.date}T${end}:00`, timeZone },
    status: "tentative" as const,
  };
}
