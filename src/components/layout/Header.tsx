"use client";

import { useEffect, useRef, useState } from "react";

import { Logo, Mark } from "@/components/brand/Logo";
import { lockScroll, scrollToTarget } from "@/components/effects/SmoothScroll";
import { CalendarIcon, CloseIcon, MailIcon, MenuIcon, PhoneIcon, WhatsAppIcon } from "@/components/ui/Icons";
import { CONTACT, NAV, externalProps, hasEmail, hasPhone, hasWhatsApp, waLink } from "@/data/site";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";

function Roll({ children }: { children: string }) {
  return (
    <span className="roll">
      <span>{children}</span>
      <span aria-hidden>{children}</span>
    </span>
  );
}

export function Header() {
  const root = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuTl = useRef<gsap.core.Timeline | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [current, setCurrent] = useState<string>(NAV[0].href);
  const wa = waLink();

  /* Esconde ao descer, volta ao subir; compacta depois do topo. */
  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      ScrollTrigger.create({
        start: 0,
        end: "max",
        onUpdate: (self) => {
          const y = self.scroll();
          el.classList.toggle("is-scrolled", y > 40);
          const hidden = self.direction === 1 && y > 640;
          el.classList.toggle("is-hidden", hidden);
          document.documentElement.classList.toggle("hdr-hidden", hidden);
        },
      });
      /* scroll spy: o sublinhado acompanha a seção visível */
      NAV.forEach((n) => {
        const target = document.querySelector(n.href);
        if (!target) return;
        ScrollTrigger.create({
          trigger: target,
          start: "top 55%",
          end: "bottom 55%",
          onToggle: (self) => self.isActive && setCurrent(n.href),
        });
      });

      gsap.from(".hdr__bar > *, .hdr__top", {
        y: -20,
        autoAlpha: 0,
        duration: 0.9,
        stagger: 0.06,
        ease: "apple",
        delay: 0.2,
      });
    },
    { scope: root },
  );

  /* Menu em tela cheia: painel desce como uma cortina e os links sobem. */
  useGSAP(
    () => {
      const m = menuRef.current;
      if (!m) return;
      menuTl.current = gsap
        .timeline({ paused: true, defaults: { ease: "expo.inOut" } })
        .set(m, { visibility: "visible" })
        .fromTo(m, { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 0.9 })
        .from(".menu__link .roll", { yPercent: 120, duration: 0.9, stagger: 0.045, ease: "apple" }, 0.35)
        .from(".menu__idx", { autoAlpha: 0, x: -10, duration: 0.5, stagger: 0.045 }, 0.5)
        .from(".menu__foot > *", { autoAlpha: 0, y: 20, duration: 0.6, stagger: 0.06, ease: "apple" }, 0.6)
        .from(".menu__mark", { rotation: -60, scale: 0.7, autoAlpha: 0, duration: 1.4, ease: "apple" }, 0.2);
    },
    { scope: menuRef },
  );

  useEffect(() => {
    const tl = menuTl.current;
    if (!tl) return;
    if (menuOpen) {
      lockScroll(true);
      tl.timeScale(1).play();
    } else {
      tl.timeScale(1.6).reverse();
      lockScroll(false);
    }
  }, [menuOpen]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const go = (href: string) => {
    const wasOpen = menuOpen;
    setMenuOpen(false);
    window.setTimeout(() => scrollToTarget(href), wasOpen ? 450 : 0);
  };

  const anchor = (href: string) => (e: React.MouseEvent) => {
    if (!href.startsWith("#")) return;
    e.preventDefault();
    go(href);
  };

  return (
    <>
      <header className="hdr" ref={root}>
        <div className="hdr__top">
          <div className="hdr__top-inner">
            <span className="hdr__top-claim">
              <i aria-hidden /> Conteúdo educativo baseado em evidências
            </span>
            <span className="hdr__sep hdr__top-hide" aria-hidden />
            <a className="hdr__top-hide" href="#referencias" onClick={anchor("#referencias")}>
              Referências científicas
            </a>
            <span className="hdr__top-right">
              {hasWhatsApp && (
                <a href={wa} {...externalProps(wa)}>
                  <WhatsAppIcon width={13} height={13} /> {CONTACT.whatsappLabel}
                </a>
              )}
              {hasPhone && (
                <a className="hdr__top-hide" href={CONTACT.phoneHref}>
                  <PhoneIcon width={13} height={13} /> {CONTACT.phoneLabel}
                </a>
              )}
              {hasEmail && (
                <a className="hdr__top-hide" href={CONTACT.emailHref}>
                  <MailIcon width={13} height={13} /> {CONTACT.emailLabel}
                </a>
              )}
            </span>
          </div>
        </div>

        <div className="hdr__bar">
          <a className="hdr__logo" href="#inicio" onClick={anchor("#inicio")} aria-label="GV Nutrition — início">
            <Logo />
          </a>

          <nav className="hdr__nav" aria-label="Principal">
            {NAV.map((n) => (
              <a
                key={n.href}
                href={n.href}
                className={current === n.href ? "is-active" : undefined}
                aria-current={current === n.href ? "true" : undefined}
                onClick={anchor(n.href)}
              >
                <Roll>{n.label}</Roll>
              </a>
            ))}
          </nav>

          <div className="hdr__right">
            <a className="btn btn--sm btn--wa hdr__wa" href={wa} {...externalProps(wa)} onClick={anchor(wa)} aria-label="Conversar pelo WhatsApp">
              <WhatsAppIcon width={17} height={17} />
              <span>WhatsApp</span>
            </a>
            <a className="btn btn--sm btn--green hdr__cta" href="#agendar" onClick={anchor("#agendar")}>
              <CalendarIcon width={16} height={16} />
              <span>Agendar consulta</span>
            </a>
            <button className="hdr__menu" onClick={() => setMenuOpen(true)} aria-label="Abrir menu" aria-expanded={menuOpen}>
              <MenuIcon width={22} height={22} />
            </button>
          </div>
        </div>
      </header>

      <div
        className="menu on-dark"
        ref={menuRef}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        aria-hidden={!menuOpen}
        inert={!menuOpen}
      >
        <div className="menu__mark" aria-hidden>
          <Mark size={600} />
        </div>
        <div className="menu__head">
          <Logo />
          <button className="menu__close" onClick={() => setMenuOpen(false)} aria-label="Fechar menu">
            <CloseIcon width={24} height={24} />
          </button>
        </div>
        <nav className="menu__nav" aria-label="Menu">
          {NAV.map((n, i) => (
            <a key={n.href} href={n.href} className="menu__link" onClick={anchor(n.href)}>
              <span className="menu__idx">{String(i + 1).padStart(2, "0")}</span>
              <Roll>{n.label}</Roll>
            </a>
          ))}
        </nav>
        <div className="menu__foot">
          <a className="btn btn--light" href="#agendar" onClick={anchor("#agendar")}>
            <CalendarIcon width={17} height={17} /> Agendar consulta
          </a>
          <a className="btn btn--ghost-light" href={wa} {...externalProps(wa)} onClick={anchor(wa)}>
            <WhatsAppIcon width={18} height={18} /> WhatsApp
          </a>
          <p className="menu__note">Conteúdo educativo. Não substitui avaliação profissional.</p>
        </div>
      </div>
    </>
  );
}
