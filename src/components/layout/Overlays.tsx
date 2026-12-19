"use client";

import { useEffect, useRef } from "react";

import { scrollToTarget } from "@/components/effects/SmoothScroll";
import { WhatsAppIcon } from "@/components/ui/Icons";
import { externalProps, hasWhatsApp, waLink } from "@/data/site";
import { gsap } from "@/lib/gsap";
import { isFinePointer } from "@/lib/motion";

/**
 * Botão flutuante do WhatsApp: entra depois do hero, recolhe sobre o
 * formulário de agendamento e o rodapé para não cobrir botões.
 */
export function WhatsAppFab() {
  const ref = useRef<HTMLAnchorElement>(null);
  const href = waLink();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const visible = (sel: string, margin: number) => {
      const r = document.querySelector(sel)?.getBoundingClientRect();
      return !!r && r.top < innerHeight - margin && r.bottom > 0;
    };
    const sync = () => {
      raf = 0;
      const hero = document.querySelector("#inicio")?.getBoundingClientRect();
      const afterHero = !hero || hero.bottom < innerHeight * 0.6;
      const covering = visible("#agendamento-form", 80) || visible(".ft", 0);
      el.classList.toggle("is-tucked", !afterHero || covering);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(sync);
    };
    sync();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <a
      ref={ref}
      className="wa-fab is-tucked"
      href={href}
      {...externalProps(href)}
      onClick={(e) => {
        if (!hasWhatsApp) {
          e.preventDefault();
          scrollToTarget("#agendar");
        }
      }}
      aria-label="Conversar pelo WhatsApp"
    >
      <span className="wa-fab__icon">
        <WhatsAppIcon width={24} height={24} />
      </span>
      <span className="wa-fab__label">
        <b>WhatsApp</b>
        <small>Fale com a equipe</small>
      </span>
    </a>
  );
}

/** Cursor: ponto + anel com inércia; mostra rótulos via data-cursor. */
export function Cursor() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !isFinePointer()) return;
    const dot = el.querySelector<HTMLElement>(".cursor__dot")!;
    const ring = el.querySelector<HTMLElement>(".cursor__ring")!;
    const label = ring.querySelector("span")!;
    const dx = gsap.quickTo(dot, "x", { duration: 0.12, ease: "power3.out" });
    const dy = gsap.quickTo(dot, "y", { duration: 0.12, ease: "power3.out" });
    const rx = gsap.quickTo(ring, "x", { duration: 0.5, ease: "power3.out" });
    const ry = gsap.quickTo(ring, "y", { duration: 0.5, ease: "power3.out" });

    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      dx(e.clientX);
      dy(e.clientY);
      rx(e.clientX);
      ry(e.clientY);
      const t = e.target as HTMLElement | null;
      const labeled = t?.closest<HTMLElement>("[data-cursor]");
      const link = t?.closest("a, button, select, label, input, textarea, [role=button]");
      el.classList.toggle("has-label", !!labeled);
      el.classList.toggle("is-link", !labeled && !!link);
      // no mapa mental o cursor nativo (mão) comunica melhor o arrasto
      el.classList.toggle("is-hidden", !!t?.closest("[data-cursor-hide]") && !link);
      if (labeled) label.textContent = labeled.dataset.cursor ?? "";
    };
    const leave = () => gsap.to(el, { autoAlpha: 0, duration: 0.2 });
    const enter = () => gsap.to(el, { autoAlpha: 1, duration: 0.2 });
    window.addEventListener("pointermove", move);
    document.addEventListener("pointerleave", leave);
    document.addEventListener("pointerenter", enter);
    return () => {
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", leave);
      document.removeEventListener("pointerenter", enter);
    };
  }, []);

  return (
    <div className="cursor" ref={ref} aria-hidden>
      <span className="cursor__dot" />
      <span className="cursor__ring">
        <span />
      </span>
    </div>
  );
}

/** Botões ganham o ponto de origem do preenchimento (--mx/--my) no hover. */
export function ButtonFx() {
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const b = (e.target as HTMLElement | null)?.closest<HTMLElement>(".btn");
      if (!b) return;
      const r = b.getBoundingClientRect();
      b.style.setProperty("--mx", `${e.clientX - r.left}px`);
      b.style.setProperty("--my", `${e.clientY - r.top}px`);
    };
    document.addEventListener("pointerover", onMove);
    return () => document.removeEventListener("pointerover", onMove);
  }, []);
  return null;
}
