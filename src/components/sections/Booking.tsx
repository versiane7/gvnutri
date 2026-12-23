"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";

import { CalendarIcon, CheckIcon, WhatsAppIcon } from "@/components/ui/Icons";
import { externalProps, hasWhatsApp, waLink } from "@/data/site";
import {
  EMPTY_BOOKING,
  SERVICE_TYPES,
  bookingMessage,
  maskPhone,
  serviceLabel,
  validateBooking,
  type BookingErrors,
  type BookingRequest,
} from "@/lib/booking";
import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/motion";

type Status =
  | { kind: "idle" }
  | { kind: "done"; data: BookingRequest }
  | { kind: "error"; message: string };

export function Booking() {
  const root = useRef<HTMLElement>(null);
  const [form, setForm] = useState<BookingRequest>(EMPTY_BOOKING);
  const [errors, setErrors] = useState<BookingErrors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof BookingRequest, boolean>>>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });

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

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const v = validateBooking(form);
    setErrors(v);
    setTouched({ name: true, phone: true, type: true, reason: true, consent: true });
    if (Object.keys(v).length) {
      const first = Object.keys(v)[0];
      root.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    if (!hasWhatsApp) {
      setStatus({ kind: "error", message: "O WhatsApp ainda não está disponível. Fale com a gente pelo Instagram @gvnutrition_." });
      return;
    }
    // aberto direto no clique, senão o navegador bloqueia; sem nova aba, segue na mesma
    const url = waLink(bookingMessage(form));
    const tab = window.open(url, "_blank");
    if (tab) tab.opener = null;
    setStatus({ kind: "done", data: form });
    if (!tab) window.location.href = url;
  };

  /* confirmação: o check se desenha */
  useEffect(() => {
    if (status.kind !== "done") return;
    // o cartão encolhe: traz o aviso de volta para a tela
    root.current?.querySelector("#agendamento-form")?.scrollIntoView({ block: "center" });
    if (prefersReducedMotion()) return;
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
              <span className="mono">01</span> Você preenche seus dados e escolhe o atendimento.
            </li>
            <li>
              <span className="mono">02</span> O WhatsApp abre com a mensagem já escrita. É só enviar.
            </li>
            <li>
              <span className="mono">03</span> A gente combina o dia e o horário por lá.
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
              <p className="mono bk__done-k">Quase lá</p>
              <h3>Falta só enviar no WhatsApp</h3>
              <p>Sua mensagem já está escrita na conversa. Toque em enviar para a gente combinar o dia e o horário. Se o WhatsApp não abriu, use o botão abaixo.</p>
              <dl className="bk__summary">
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
                <a className="btn btn--green" href={waLink(bookingMessage(status.data))} {...externalProps(waLink())}>
                  <WhatsAppIcon width={18} height={18} /> Abrir o WhatsApp
                </a>
                <button className="btn btn--ghost" onClick={reset}>
                  Preencher de novo
                </button>
              </div>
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

              <div className={`fld fld--full${err("phone") ? " is-err" : ""}`}>
                <label htmlFor="bk-phone">Telefone / WhatsApp *</label>
                <input id="bk-phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="(00) 00000-0000" value={form.phone} onChange={(e) => set("phone", maskPhone(e.target.value))} onBlur={() => blur("phone")} aria-invalid={!!err("phone")} aria-describedby={err("phone") ? "bk-phone-e" : undefined} />
                {err("phone") && <p className="fld__err" id="bk-phone-e">{err("phone")}</p>}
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
                <button className="btn btn--green" type="submit">
                  <WhatsAppIcon width={18} height={18} /> Continuar no WhatsApp
                </button>
                <p className="mono">O dia e o horário são combinados na conversa.</p>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
