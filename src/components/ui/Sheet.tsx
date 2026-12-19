"use client";

import { useEffect, useRef, type ReactNode } from "react";

import { lockScroll } from "@/components/effects/SmoothScroll";
import { CloseIcon } from "@/components/ui/Icons";
import { gsap } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/motion";

/** Painel lateral (folha inferior no celular) com foco preso e Esc para fechar. */
export function Sheet({
  open,
  onClose,
  label,
  head,
  children,
}: {
  open: boolean;
  onClose: () => void;
  label: string;
  head?: ReactNode;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const panel = el.querySelector<HTMLElement>(".sheet__panel")!;
    const scrim = el.querySelector<HTMLElement>(".sheet__scrim")!;
    const mobile = window.matchMedia("(max-width: 640px)").matches;
    const reduce = prefersReducedMotion();

    if (open) {
      lastFocus.current = document.activeElement as HTMLElement;
      lockScroll(true);
      gsap.set(el, { visibility: "visible" });
      gsap.fromTo(scrim, { opacity: 0 }, { opacity: 1, duration: reduce ? 0 : 0.4 });
      gsap.fromTo(
        panel,
        mobile ? { yPercent: 105 } : { xPercent: 105 },
        { xPercent: 0, yPercent: 0, duration: reduce ? 0 : 0.8, ease: "expo.out" },
      );
      window.setTimeout(() => el.querySelector<HTMLElement>(".sheet__close")?.focus(), 60);
    } else if (el.style.visibility === "visible") {
      gsap.to(scrim, { opacity: 0, duration: reduce ? 0 : 0.3 });
      gsap.to(panel, {
        ...(mobile ? { yPercent: 105 } : { xPercent: 105 }),
        duration: reduce ? 0 : 0.5,
        ease: "power3.in",
        onComplete: () => {
          gsap.set(el, { visibility: "hidden" });
          lockScroll(false);
          lastFocus.current?.focus?.();
        },
      });
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab" && ref.current) {
        const f = ref.current.querySelectorAll<HTMLElement>('button, a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
        if (!f.length) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <div className="sheet" ref={ref} role="dialog" aria-modal="true" aria-label={label} aria-hidden={!open} inert={!open}>
      <div className="sheet__scrim" onClick={onClose} />
      <div className="sheet__panel" data-lenis-prevent>
        <div className="sheet__head">
          {head}
          <button className="sheet__close" onClick={onClose} aria-label="Fechar">
            <CloseIcon width={20} height={20} />
          </button>
        </div>
        <div className="sheet__body">{children}</div>
      </div>
    </div>
  );
}
