"use client";

import { useRef } from "react";

import { scrollToTarget } from "@/components/effects/SmoothScroll";
import { ArrowUpRight, InstagramIcon, MailIcon, PhoneIcon, WhatsAppIcon } from "@/components/ui/Icons";
import { CONTACT, SITE, externalProps, hasEmail, hasPhone, hasWhatsApp, waLink } from "@/data/site";
import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/motion";

const SUPPORT = [
  { t: "Canal de atendimento", d: "Atendimento pelo WhatsApp em horário comercial." },
  { t: "Dúvidas sobre consultas", d: "Formatos, duração, preparação e como funciona a primeira conversa." },
  { t: "Informações sobre o projeto", d: "Conteúdo, fontes científicas, parcerias e uso educacional do material." },
  { t: "Atendimento ao visitante", d: "Sugestões, correções de conteúdo e acessibilidade do site." },
];

export function Contact() {
  const root = useRef<HTMLElement>(null);
  const wa = waLink();

  useGSAP(
    () => {
      if (!root.current || prefersReducedMotion()) return;
      gsap.from(".ct__line", {
        y: 40,
        autoAlpha: 0,
        stagger: 0.1,
        duration: 1.1,
        ease: "apple",
        scrollTrigger: { trigger: root.current, start: "top 72%" },
      });
      gsap.from(".ct__support li", {
        y: 24,
        autoAlpha: 0,
        stagger: 0.06,
        duration: 0.9,
        ease: "apple",
        scrollTrigger: { trigger: ".ct__support", start: "top 85%" },
      });
    },
    { scope: root },
  );

  const anchor = (href: string) => (e: React.MouseEvent) => {
    if (!href.startsWith("#")) return;
    e.preventDefault();
    scrollToTarget(href);
  };

  const lines = [
    { k: "Telefone", v: CONTACT.phoneLabel, href: CONTACT.phoneHref, icon: <PhoneIcon width={22} height={22} />, ok: hasPhone },
    { k: "WhatsApp", v: CONTACT.whatsappLabel, href: wa, icon: <WhatsAppIcon width={22} height={22} />, ok: hasWhatsApp },
    { k: "E-mail", v: CONTACT.emailLabel, href: CONTACT.emailHref, icon: <MailIcon width={22} height={22} />, ok: hasEmail },
    { k: "Instagram", v: SITE.instagramHandle, href: SITE.instagram, icon: <InstagramIcon width={22} height={22} />, ok: true },
  ].filter((l) => l.ok);

  return (
    <section className="ct" id="contato" ref={root} aria-labelledby="ct-title">
      <div className="container ct__grid">
        <div className="ct__left">
          <p className="eyebrow">Contato e suporte</p>
          <h2 className="section-title" id="ct-title">
            Fale <em>conosco</em>
          </h2>
          <ul className="ct__lines">
            {lines.map((l) => (
              <li key={l.k}>
                <a className="ct__line" href={l.href} {...externalProps(l.href)} onClick={anchor(l.href)}>
                  <span className="ct__icon">{l.icon}</span>
                  <span className="ct__txt">
                    <span className="mono">{l.k}</span>
                    <b>{l.v}</b>
                  </span>
                  <ArrowUpRight className="ct__arrow" width={22} height={22} />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="ct__right">
          <h3 className="mono ct__sub">Suporte</h3>
          <ol className="ct__support">
            {SUPPORT.map((s, i) => (
              <li key={s.t}>
                <span className="mono">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <b>{s.t}</b>
                  <p>{s.d}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="ct__note">
            Em situações de crise ou risco, procure atendimento de emergência (SAMU 192) ou o CVV pelo telefone 188, que
            funciona 24 horas.
          </p>
        </div>
      </div>
    </section>
  );
}
