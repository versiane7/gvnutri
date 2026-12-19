import { toCalendarEvent, validateBooking, type BookingRequest } from "@/lib/booking";

/**
 * POST /api/agendamento
 *
 * Recebe a solicitação, valida de novo no servidor e — se a variável
 * BOOKING_WEBHOOK_URL estiver configurada — encaminha o JSON para ela
 * (Google Apps Script → Google Calendar, Make, Zapier, n8n, CRM…).
 *
 * Sem webhook, a resposta informa `delivered: false` e o site avisa o
 * visitante de forma honesta, oferecendo o WhatsApp para concluir.
 */
export async function POST(request: Request) {
  let body: Partial<BookingRequest>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "JSON inválido." }, { status: 400 });
  }

  const data: BookingRequest = {
    name: String(body.name ?? "").slice(0, 200),
    phone: String(body.phone ?? "").slice(0, 40),
    email: String(body.email ?? "").slice(0, 200),
    date: String(body.date ?? ""),
    time: String(body.time ?? ""),
    type: (String(body.type ?? "") as BookingRequest["type"]) || "",
    reason: String(body.reason ?? "").slice(0, 1000),
    consent: body.consent === true,
    company: String(body.company ?? ""),
  };

  // robôs preenchem o campo invisível — respondemos "ok" sem processar
  if (data.company) return Response.json({ ok: true, delivered: false, protocol: null });

  // o servidor pode estar em UTC: tolera um dia para não recusar "hoje" no Brasil
  const errors = validateBooking(data, new Date(Date.now() - 24 * 60 * 60 * 1000));
  if (Object.keys(errors).length) {
    return Response.json({ ok: false, errors }, { status: 422 });
  }

  const protocol = `AD-${data.date.replace(/-/g, "").slice(2)}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
  const payload = {
    protocol,
    status: "solicitado",
    receivedAt: new Date().toISOString(),
    request: { ...data, company: undefined },
    calendarEvent: toCalendarEvent(data),
  };

  const webhook = process.env.BOOKING_WEBHOOK_URL;
  if (!webhook) {
    // Ambiente sem integração: nada é perdido em silêncio — o cliente
    // recebe delivered:false e orienta o visitante.
    console.info("[agendamento] webhook não configurado; solicitação não encaminhada", protocol);
    return Response.json({ ok: true, delivered: false, protocol });
  }

  try {
    const res = await fetch(webhook, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(process.env.BOOKING_WEBHOOK_SECRET ? { Authorization: `Bearer ${process.env.BOOKING_WEBHOOK_SECRET}` } : {}),
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) throw new Error(`webhook respondeu ${res.status}`);
    return Response.json({ ok: true, delivered: true, protocol });
  } catch (err) {
    console.error("[agendamento] falha ao encaminhar", protocol, err);
    return Response.json({ ok: false, error: "Não foi possível enviar agora. Tente novamente ou use o WhatsApp." }, { status: 502 });
  }
}
