"use client";

import { useRef, useState } from "react";

import { SceneArt } from "@/components/illustrations/Scenes";
import { ArrowRight } from "@/components/ui/Icons";
import { Sheet } from "@/components/ui/Sheet";
import { EVIDENCE_LABEL } from "@/data/brain";
import { SCENES, type SceneId } from "@/data/everyday";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { DESKTOP_QUERY, prefersReducedMotion } from "@/lib/motion";

const LOOP_LABELS = [
  ["cue", "Pista"],
  ["expect", "Expectativa"],
  ["action", "Ação"],
  ["result", "Resultado"],
  ["learn", "Aprendizado"],
] as const;

export function Everyday() {
  const root = useRef<HTMLElement>(null);
  const [open, setOpen] = useState<SceneId | null>(null);
  const scene = SCENES.find((s) => s.id === open);

  /* No desktop a faixa de cenas corre na horizontal enquanto a seção fica
     presa; no celular é uma rolagem lateral nativa com encaixe. */
  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add(DESKTOP_QUERY, () => {
        if (prefersReducedMotion()) return;
        const track = el.querySelector<HTMLElement>(".ed__track")!;
        const dist = () => track.scrollWidth - window.innerWidth + 64;
        const tween = gsap.to(track, {
          x: () => -dist(),
          ease: "none",
          scrollTrigger: {
            trigger: el.querySelector(".ed__pin"),
            start: "top top",
            end: () => `+=${dist()}`,
            pin: true,
            scrub: 0.8,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const bar = el.querySelector<HTMLElement>(".ed__progress i");
              if (bar) bar.style.transform = `scaleX(${self.progress})`;
            },
          },
        });
        /* cada cena "acende" ao entrar no centro */
        gsap.utils.toArray<HTMLElement>(".ed__card").forEach((card) => {
          gsap.from(card.querySelector(".ed__art"), {
            scale: 0.9,
            autoAlpha: 0.2,
            ease: "none",
            scrollTrigger: { trigger: card, containerAnimation: tween, start: "left 95%", end: "left 55%", scrub: true },
          });
        });
      });
      mm.add("(max-width: 900px)", () => {
        gsap.from(".ed__card", {
          y: 40,
          autoAlpha: 0,
          duration: 1,
          stagger: 0.08,
          ease: "apple",
          scrollTrigger: { trigger: ".ed__track", start: "top 85%" },
        });
      });
      if (!prefersReducedMotion()) {
        gsap.from(".ed__head > *", {
          y: 36,
          autoAlpha: 0,
          stagger: 0.08,
          duration: 1,
          ease: "apple",
          scrollTrigger: { trigger: el, start: "top 75%" },
        });
      }
      ScrollTrigger.refresh();
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section className="ed" id="comportamento" ref={root} aria-labelledby="ev-title">
      <div className="ed__pin">
        <div className="container ed__head">
          <p className="eyebrow">Capítulo 05 · Dopamina no dia a dia</p>
          <div className="ed__head-row">
            <h2 className="section-title" id="ev-title">
              Seis cenas <em>comuns</em>
            </h2>
            <p className="lead">
              O mesmo sistema que nos ajuda a aprender o que importa também responde ao celular, à comida e ao aplauso. Veja
              o ciclo por trás de cada situação.
            </p>
          </div>
        </div>

        <div className="ed__viewport">
          <ol className="ed__track">
            {SCENES.map((s, i) => (
              <li className="ed__card" key={s.id}>
                <div className="ed__art">
                  <SceneArt id={s.id} />
                  <span className="ed__num mono">{String(i + 1).padStart(2, "0")}</span>
                </div>
                <div className="ed__text">
                  <p className="ed__kicker mono">{s.kicker}</p>
                  <h3>{s.title}</h3>
                  <p>{s.short}</p>
                  <button className="link-arrow" onClick={() => setOpen(s.id)} data-cursor="Abrir">
                    Explorar o ciclo <ArrowRight />
                  </button>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="container ed__foot" aria-hidden>
          <span className="mono">Role para percorrer</span>
          <span className="ed__progress">
            <i />
          </span>
          <span className="mono">06 cenas</span>
        </div>
      </div>

      <Sheet
        open={!!scene}
        onClose={() => setOpen(null)}
        label={scene ? `Ciclo: ${scene.title}` : "Detalhes"}
        head={<p className="mono sheet__kicker">{scene?.kicker}</p>}
      >
        {scene && (
          <article className="ed-detail">
            <div className="ed-detail__art">
              <SceneArt id={scene.id} />
            </div>
            <h3>{scene.title}</h3>
            <p className="ed-detail__lead">{scene.short}</p>
            <ol className="ed-detail__loop">
              {LOOP_LABELS.map(([k, label], i) => (
                <li key={k}>
                  <span className="mono">{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <b>{label}</b>
                    <p>{scene.loop[k]}</p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="ed-detail__note">
              <span className={`ev ev--${scene.ev}`}>{EVIDENCE_LABEL[scene.ev]}</span>
              <p>{scene.note}</p>
              <p className="mono ed-detail__src">Fontes: {scene.sources.join(" · ")}</p>
            </div>
            <div className="ed-detail__tip">
              <p className="mono">Na prática</p>
              <p>{scene.tip}</p>
            </div>
          </article>
        )}
      </Sheet>
    </section>
  );
}
