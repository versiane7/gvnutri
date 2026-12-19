"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";

import { CalendarIcon, CheckIcon, WhatsAppIcon } from "@/components/ui/Icons";
import { externalProps, hasWhatsApp, waLink } from "@/data/site";
import {
  EMPTY_BOOKING,
  SERVICE_TYPES,
  TIME_SLOTS,
  bookingMessage,
  formatDateBR,
  maskPhone,
  maxDateISO,
  serviceLabel,
  todayISO,
  validateBooking,
  type BookingErrors,
  type BookingRequest,
} from "@/lib/booking";
import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/motion";
import { useClientValue } from "@/lib/useClientValue";

type Status =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "done"; delivered: boolean; protocol: string | null; data: BookingRequest }
  | { kind: "error"; message: string };

export function Booking() {
  const root = useRef<HTMLElement>(null);
  const [form, setForm] = useState<BookingRequest>(EMPTY_BOOKING);
  const [errors, setErrors] = useState<BookingErrors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof BookingRequest, boolean>>>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  // datas calculadas no cliente (fuso do visitante)
  const minDate = useClientValue(todayISO, "");
  const maxDate = useClientValue(maxDateISO, "");

  useGSAP(
    () => {
      const el = root.current;
      if (!el || prefersReducedMotion()) return;
      gsap.from(".bk__intro > *", {
        y: 36,
        autoAlpha: 0,
        stagger: 0.08,
        duration: 1,
        ease: "apple",
        scrollTrigger: { trigger: el, start: "top 72%" },
      });
      gsap.from(".bk__card", { y: 60, autoAlpha: 0, duration: 1.2, ease: "apple", scrollTrigger: { trigger: el, start: "top 65%" } });
    },
    { scope: root },
  );

  const set = <K extends keyof BookingRequest>(k: K, v: BookingRequest[K]) => {
    const next = { ...form, [k]: v };
    setForm(next);
    if (touched[k]) setErrors(validateBooking(next));
  };
  const blur = (k: keyof BookingRequest) => {
    setTouched((t) => ({ ...t, [k]: true }));
    setErrors(validateBooking(form));
  };
  const err = (k: keyof BookingRequest) => (touched[k] ? errors[k] : undefined);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const v = validateBooking(form);
    setErrors(v);
    setTouched({ name: true, phone: true, email: true, date: true, time: true, type: true, reason: true, consent: true });
    if (Object.keys(v).length) {
      const first = Object.keys(v)[0];
      root.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setStatus({ kind: "sending" });
    try {
      const res = await fetch("/api/agendamento", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        if (json.errors) setErrors(json.errors);
        setStatus({ kind: "error", message: json.error ?? "Revise os campos destacados." });
        return;
      }
      setStatus({ kind: "done", delivered: !!json.delivered, protocol: json.protocol, data: form });
    } catch {
      setStatus({ kind: "error", message: "Sem conexão no momento. Tente novamente ou fale pelo WhatsApp." });
    }
  };

  /* confirmação: o check se desenha */
  useEffect(() => {
    if (status.kind !== "done" || prefersReducedMotion()) return;
    const el = root.current?.querySelector(".bk__done");
    if (!el) return;
    gsap
      .timeline()
      .from(el, { autoAlpha: 0, y: 24, duration: 0.7, ease: "apple" })
      .from(el.querySelectorAll(".bk__check circle, .bk__check path"), { drawSVG: "0%", duration: 0.9, stagger: 0.25, ease: "power2.inOut" }, 0.1)
      .from(el.querySelectorAll(".bk__done > *:not(.bk__check)"), { y: 16, autoAlpha: 0, stagger: 0.06, duration: 0.6 }, 0.4);
  }, [status.kind]);

  const reset = () => {
    setForm(EMPTY_BOOKING);
    setTouched({});
    setErrors({});
    setStatus({ kind: "idle" });
  };

  return (
    <section className="bk on-dark" id="agendar" ref={root} aria-labelledby="bk-title">
      <div className="bk__bg grain" aria-hidden />
      <div className="container bk__grid">
        <div className="bk__intro">
          <p className="eyebrow eyebrow--light">Atendimento</p>
          <h2 className="section-title" id="bk-title">
            Agende sua <em>consulta</em>
          </h2>
          <p className="lead">
            Um espaço para compreender melhor seu comportamento, sua saúde cerebral e os mecanismos que influenciam sua
            qualidade de vida.
          </p>
          <ol className="bk__steps">
            <li>
              <span className="mono">01</span> Você envia a solicitação com data e horário de preferência.
            </li>
            <li>
              <span className="mono">02</span> A equipe verifica a disponibilidade da agenda.
            </li>
            <li>
              <span className="mono">03</span> Você recebe o retorno para confirmar o horário.
            </li>
          </ol>
          <a className="btn btn--light" href="#agendamento-form" onClick={(e) => {
            e.preventDefault();
            root.current?.querySelector<HTMLInputElement>('[name="name"]')?.focus();
          }}>
            <CalendarIcon width={18} height={18} /> Agendar consulta
          </a>
        </div>

        <div className="bk__card" id="agendamento-form">
          {status.kind === "done" ? (
            <div className="bk__done" role="status" aria-live="polite">
              <svg className="bk__check" viewBox="0 0 64 64" aria-hidden>
                <circle cx="32" cy="32" r="29" />
                <path d="M19 33l9 9 17-19" />
              </svg>
              <p className="mono bk__done-k">{status.protocol ? `Protocolo ${status.protocol}` : "Solicitação"}</p>
              <h3>{status.delivered ? "Solicitação recebida" : "Solicitação registrada"}</h3>
              <p>
                {status.delivered
                  ? "Recebemos seu pedido. Isto ainda não é a confirmação do horário: entraremos em contato para confirmar a disponibilidade."
                  : "Seu pedido foi validado, mas o canal automático de recebimento ainda não está ativo. Para garantir o contato, envie a solicitação também pelo WhatsApp."}
              </p>
              <dl className="bk__summary">
                <div>
                  <dt>Data desejada</dt>
                  <dd>
                    {formatDateBR(status.data.date)} · {status.data.time}
                  </dd>
                </div>
                <div>
                  <dt>Atendimento</dt>
                  <dd>{serviceLabel(status.data.type)}</dd>
                </div>
                <div>
                  <dt>Contato</dt>
                  <dd>{status.data.phone}</dd>
                </div>
              </dl>
              <div className="bk__done-ctas">
                {hasWhatsApp && (
                  <a className="btn btn--green" href={waLink(bookingMessage(status.data, status.protocol ?? undefined))} {...externalProps(waLink())}>
                    <WhatsAppIcon width={18} height={18} /> Enviar pelo WhatsApp
                  </a>
                )}
                <button className="btn btn--ghost" onClick={reset}>
                  Nova solicitação
                </button>
              </div>
              {!hasWhatsApp && !status.delivered && (
                <p className="bk__warn mono">Configuração pendente: número de WhatsApp e canal de recebimento ainda não definidos.</p>
              )}
            </div>
          ) : (
            <form className="bk__form" onSubmit={submit} noValidate>
              <header className="bk__form-head">
                <h3>Solicitação de agendamento</h3>
                <p>Campos com * são obrigatórios.</p>
              </header>

              <div className={`fld fld--full${err("name") ? " is-err" : ""}`}>
                <label htmlFor="bk-name">Nome completo *</label>
                <input id="bk-name" name="name" autoComplete="name" value={form.name} onChange={(e) => set("name", e.target.value)} onBlur={() => blur("name")} aria-invalid={!!err("name")} aria-describedby={err("name") ? "bk-name-e" : undefined} />
                {err("name") && <p className="fld__err" id="bk-name-e">{err("name")}</p>}
              </div>

              <div className={`fld${err("phone") ? " is-err" : ""}`}>
                <label htmlFor="bk-phone">Telefone / WhatsApp *</label>
                <input id="bk-phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="(00) 00000-0000" value={form.phone} onChange={(e) => set("phone", maskPhone(e.target.value))} onBlur={() => blur("phone")} aria-invalid={!!err("phone")} aria-describedby={err("phone") ? "bk-phone-e" : undefined} />
                {err("phone") && <p className="fld__err" id="bk-phone-e">{err("phone")}</p>}
              </div>

              <div className={`fld${err("email") ? " is-err" : ""}`}>
                <label htmlFor="bk-email">E-mail *</label>
                <input id="bk-email" name="email" type="email" autoComplete="email" inputMode="email" value={form.email} onChange={(e) => set("email", e.target.value)} onBlur={() => blur("email")} aria-invalid={!!err("email")} aria-describedby={err("email") ? "bk-email-e" : undefined} />
                {err("email") && <p className="fld__err" id="bk-email-e">{err("email")}</p>}
              </div>

              <div className={`fld${err("date") ? " is-err" : ""}`}>
                <label htmlFor="bk-date">Data desejada *</label>
                <input id="bk-date" name="date" type="date" min={minDate || undefined} max={maxDate || undefined} value={form.date} onChange={(e) => set("date", e.target.value)} onBlur={() => blur("date")} aria-invalid={!!err("date")} aria-describedby={err("date") ? "bk-date-e" : undefined} />
                {err("date") && <p className="fld__err" id="bk-date-e">{err("date")}</p>}
              </div>

              <div className={`fld${err("time") ? " is-err" : ""}`}>
                <label htmlFor="bk-time">Horário desejado *</label>
                <select id="bk-time" name="time" value={form.time} onChange={(e) => set("time", e.target.value)} onBlur={() => blur("time")} aria-invalid={!!err("time")} aria-describedby={err("time") ? "bk-time-e" : undefined}>
                  <option value="">Selecione</option>
                  {TIME_SLOTS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
                {err("time") && <p className="fld__err" id="bk-time-e">{err("time")}</p>}
              </div>

              <fieldset className={`fld fld--full fld--radio${err("type") ? " is-err" : ""}`}>
                <legend>Tipo de atendimento *</legend>
                <div className="fld__options">
                  {SERVICE_TYPES.map((s) => (
                    <label key={s.value} className={form.type === s.value ? "is-on" : undefined}>
                      <input type="radio" name="type" value={s.value} checked={form.type === s.value} onChange={() => { set("type", s.value); setTouched((t) => ({ ...t, type: true })); }} />
                      <span>{s.label}</span>
                    </label>
                  ))}
                </div>
                {err("type") && <p className="fld__err">{err("type")}</p>}
              </fieldset>

              <div className={`fld fld--full${err("reason") ? " is-err" : ""}`}>
                <label htmlFor="bk-reason">
                  Motivo do contato <span className="fld__opt">(opcional)</span>
                </label>
                <textarea id="bk-reason" name="reason" rows={3} maxLength={800} placeholder="Conte brevemente o que você gostaria de compreender ou trabalhar." value={form.reason} onChange={(e) => set("reason", e.target.value)} onBlur={() => blur("reason")} />
                <span className="fld__count mono">{form.reason.length}/800</span>
              </div>

              {/* honeypot */}
              <div className="bk__hp" aria-hidden>
                <label htmlFor="bk-company">Empresa</label>
                <input id="bk-company" name="company" tabIndex={-1} autoComplete="off" value={form.company} onChange={(e) => set("company", e.target.value)} />
              </div>

              <div className={`fld fld--full fld--check${err("consent") ? " is-err" : ""}`}>
                <label>
                  <input type="checkbox" name="consent" checked={form.consent} onChange={(e) => { set("consent", e.target.checked); setTouched((t) => ({ ...t, consent: true })); }} />
                  <span className="fld__box" aria-hidden>
                    <CheckIcon width={14} height={14} />
                  </span>
                  <span>
                    Concordo com o uso destes dados apenas para retorno sobre o agendamento, conforme a{" "}
                    <a href="/privacidade">Política de Privacidade</a>.
                  </span>
                </label>
                {err("consent") && <p className="fld__err">{err("consent")}</p>}
              </div>

              {status.kind === "error" && (
                <p className="bk__error" role="alert">
                  {status.message}
                </p>
              )}

              <div className="bk__submit">
                <button className="btn btn--green" type="submit" disabled={status.kind === "sending"}>
                  {status.kind === "sending" ? "Enviando…" : "Solicitar agendamento"}
                </button>
                <p className="mono">Esta é uma solicitação. O horário será confirmado pela equipe.</p>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
