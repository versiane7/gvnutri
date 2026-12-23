"use client";

import { useRef } from "react";

import { Logo } from "@/components/brand/Logo";
import { scrollToTarget } from "@/components/effects/SmoothScroll";
import { InstagramIcon } from "@/components/ui/Icons";
import { CONTACT, SITE, externalProps, hasEmail, hasWhatsApp, waLink } from "@/data/site";
import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/motion";
import { useClientValue } from "@/lib/useClientValue";

/** Rodapé verde-escuro com a assinatura gigante subindo do chão. */
export function Footer() {
  const ref = useRef<HTMLElement>(null);
  const wa = waLink();
  // o ano é lido no navegador: ler a hora durante o pré-render quebra o build (Cache Components)
  const year = useClientValue(() => new Date().getFullYear(), null);

  useGSAP(
    () => {
      if (!ref.current || prefersReducedMotion()) return;
      gsap.from(".ft__mark span", {
        yPercent: 100,
        duration: 1.4,
        stagger: 0.06,
        ease: "expo.out",
        scrollTrigger: { trigger: ".ft__mark", start: "top 98%", once: true },
      });
    },
    { scope: ref },
  );

  const anchor = (href: string) => (e: React.MouseEvent) => {
    if (!href.startsWith("#")) return;
    e.preventDefault();
    scrollToTarget(href);
  };

  const cols = [
    {
      t: "Projeto",
      links: [
        { l: "Sobre a GV Nutrition", h: "#sobre" },
        { l: "Referências científicas", h: "#referencias" },
        { l: "Política de privacidade", h: "/privacidade" },
      ],
    },
    {
      t: "Explorar",
      links: [
        { l: "Mapa mental", h: "#mapa" },
        { l: "Atlas do cérebro", h: "#cerebro" },
        { l: "Conhecimento na prática", h: "#conhecimento" },
      ],
    },
    {
      t: "Contato",
      links: [
        { l: "Agendar consulta", h: "#agendar" },
        ...(hasWhatsApp ? [{ l: `WhatsApp ${CONTACT.whatsappLabel}`, h: wa }] : []),
        ...(hasEmail ? [{ l: `E-mail ${CONTACT.emailLabel}`, h: CONTACT.emailHref }] : []),
        { l: `Instagram ${SITE.instagramHandle}`, h: SITE.instagram },
      ],
    },
  ];

  return (
    <footer className="ft on-dark" ref={ref}>
      <div className="container ft__top">
        <div className="ft__brand">
          <Logo />
          <p>
            Nutrição para emagrecer sem recomeçar toda segunda. {SITE.slogan}: um atlas sobre dopamina, motivação e
            comportamento, escrito com base em evidências.
          </p>
          <a className="ft__ig" href={SITE.instagram} target="_blank" rel="noopener noreferrer">
            <InstagramIcon width={18} height={18} /> {SITE.instagramHandle}
          </a>
        </div>
        <nav className="ft__cols" aria-label="Rodapé">
          {cols.map((c) => (
            <div key={c.t}>
              <p className="mono ft__k">{c.t}</p>
              <ul>
                {c.links.map((l) => (
                  <li key={l.l}>
                    <a href={l.h} {...externalProps(l.h)} onClick={anchor(l.h)}>
                      {l.l}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>

      <div className="container ft__legal">
        <p className="ft__disclaimer">
          <b>Aviso:</b> o conteúdo deste site tem finalidade exclusivamente educativa e não substitui avaliação, diagnóstico
          ou tratamento por profissional de saúde. Ilustrações são esquemas didáticos, com proporções simplificadas.
        </p>
        <p className="mono ft__copy">
          © {year ? `${year} ` : ""}{SITE.name}. Todos os direitos reservados.
        </p>
      </div>

      <p className="ft__mark" aria-hidden>
        {"DOPAMINA".split("").map((c, i) => (
          <span key={i}>{c}</span>
        ))}
      </p>
    </footer>
  );
}
