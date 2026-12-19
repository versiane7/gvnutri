"use client";

import { useRef } from "react";

import { scrollToTarget } from "@/components/effects/SmoothScroll";
import { BrainSagittal } from "@/components/illustrations/BrainSagittal";
import { ArrowDown, ArrowRight } from "@/components/ui/Icons";
import { gsap, SplitText, useGSAP } from "@/lib/gsap";
import { isFinePointer, prefersReducedMotion } from "@/lib/motion";

const FACTS = [
  { k: "C₈H₁₁NO₂", v: "Uma catecolamina: anel catecol e um grupo amina." },
  { k: "≈ 400–600 mil", v: "Neurônios dopaminérgicos no mesencéfalo humano — poucos, com alcance enorme." },
  { k: "3 vias", v: "Mesolímbica, mesocortical e nigroestriatal, as mais estudadas." },
];

export function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      if (prefersReducedMotion()) return;
      const q = gsap.utils.selector(el);

      const big = new SplitText(q(".hero__big"), { type: "chars", mask: "chars" });
      const rest = new SplitText(q(".hero__rest"), { type: "lines", mask: "lines", linesClass: "split-line" });

      const tl = gsap.timeline({ defaults: { ease: "apple" }, delay: 0.35 });
      tl.from(big.chars, { yPercent: 110, duration: 1.3, stagger: 0.04 })
        .from(rest.lines, { yPercent: 110, duration: 1.1, stagger: 0.08 }, 0.25)
        .from(q(".hero__fade"), { y: 22, autoAlpha: 0, filter: "blur(6px)", duration: 1, stagger: 0.08 }, 0.55)
        .from(q(".hero__plate"), { autoAlpha: 0, scale: 0.97, duration: 1.4 }, 0.1)
        .from(q(".bs-outline, .bs-cerebellum, .bs-stem"), { drawSVG: "0%", duration: 2.2, ease: "power2.inOut" }, 0.2)
        .from(q(".bs-cerebrum, .bs-cortex, .bs-cc, .bs-thal"), { opacity: 0, duration: 1.4 }, 0.8)
        .from(q(".bs-sulcus, .bs-folia, .bs-arbor, .bs-fornix"), { drawSVG: "0%", duration: 1.4, stagger: 0.03, ease: "power2.out" }, 0.9)
        .from(q(".bs-region"), { scale: 0, transformOrigin: "50% 50%", autoAlpha: 0, duration: 1, stagger: 0.08, ease: "back.out(1.6)" }, 1.5)
        .from(q(".bs-paths"), { autoAlpha: 0, duration: 0.8 }, 1.9)
        .from(q(".bs-label__line"), { drawSVG: "0%", duration: 0.9, stagger: 0.08, ease: "power2.inOut" }, 2)
        .from(q(".bs-label__text, .bs-label__dot"), { autoAlpha: 0, duration: 0.6, stagger: 0.05 }, 2.3)
        .from(q(".hero__fig > *"), { autoAlpha: 0, y: 10, duration: 0.8, stagger: 0.06 }, 2.2)
        .from(q(".hero__fact"), { autoAlpha: 0, y: 24, duration: 1, stagger: 0.08 }, 1.2);

      /* a prancha acompanha o cursor, como uma lâmina sob a lupa */
      if (isFinePointer()) {
        const plate = q<HTMLElement>(".hero__plate")[0];
        const rx = gsap.quickTo(plate, "rotationY", { duration: 1.2, ease: "power3.out" });
        const ry = gsap.quickTo(plate, "rotationX", { duration: 1.2, ease: "power3.out" });
        const move = (e: PointerEvent) => {
          const nx = e.clientX / window.innerWidth - 0.5;
          const ny = e.clientY / window.innerHeight - 0.5;
          rx(nx * 5);
          ry(-ny * 4);
        };
        el.addEventListener("pointermove", move);
        return () => el.removeEventListener("pointermove", move);
      }
    },
    { scope: root },
  );

  return (
    <section className="hero" id="inicio" ref={root} aria-labelledby="hero-title">
      <div className="hero__bg lab-grid" aria-hidden />
      <div className="hero__inner container">
        <div className="hero__copy">
          <p className="eyebrow hero__fade">GV Nutrition · Seu prato + seu cérebro</p>
          <h1 className="hero__title" id="hero-title">
            <span className="hero__big">Dopamina:</span>
            <span className="hero__rest">Entenda o sistema que move o seu cérebro.</span>
          </h1>
          <p className="hero__sub hero__fade">
            Descubra como a dopamina influencia sua motivação, seus desejos, sua capacidade de concentração e a maneira
            como você experimenta o prazer.
          </p>
          <div className="hero__ctas hero__fade">
            <a
              className="btn btn--green"
              href="#sinapse"
              onClick={(e) => {
                e.preventDefault();
                scrollToTarget("#sinapse");
              }}
            >
              Explorar o funcionamento da dopamina
              <ArrowRight className="btn__arrow" width={18} height={18} />
            </a>
            <a
              className="btn btn--ghost"
              href="#comportamento"
              onClick={(e) => {
                e.preventDefault();
                scrollToTarget("#comportamento");
              }}
            >
              Entender meu comportamento
            </a>
          </div>
        </div>

        <figure className="hero__figure">
          <div className="hero__plate plate">
            <span className="plate__corner plate__corner--tl" />
            <span className="plate__corner plate__corner--tr" />
            <span className="plate__corner plate__corner--bl" />
            <span className="plate__corner plate__corner--br" />
            <span className="hero__plate-tag mono">FIG. 01</span>
            <span className="hero__plate-axis mono" aria-hidden>
              <span>ANT.</span>
              <i />
              <span>POST.</span>
            </span>
            <BrainSagittal className="hero__brain" />
          </div>
          <figcaption className="hero__fig">
            <span className="mono">Corte sagital mediano · vias dopaminérgicas</span>
            <span className="hero__legend">
              <span>
                <i className="lg lg--ml" /> Mesolímbica
              </span>
              <span>
                <i className="lg lg--mc" /> Mesocortical
              </span>
              <span>
                <i className="lg lg--ns" /> Nigroestriatal
              </span>
            </span>
          </figcaption>
        </figure>
      </div>

      <div className="hero__facts container">
        {FACTS.map((f) => (
          <div className="hero__fact" key={f.k}>
            <strong>{f.k}</strong>
            <span>{f.v}</span>
          </div>
        ))}
        <button className="hero__scroll hero__fact" onClick={() => scrollToTarget("#dopamina")} aria-label="Rolar para o conteúdo">
          <span className="mono">Role para explorar</span>
          <ArrowDown width={18} height={18} />
        </button>
      </div>
    </section>
  );
}
