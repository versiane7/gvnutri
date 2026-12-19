"use client";

import { useCallback, useMemo, useRef, useState } from "react";

import { PauseIcon, PlayIcon } from "@/components/ui/Icons";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/motion";

const STEPS = [
  {
    t: "Impulso elétrico",
    d: "Um potencial de ação percorre o axônio e chega ao terminal, despolarizando a membrana.",
  },
  {
    t: "Entrada de cálcio",
    d: "A despolarização abre canais de cálcio dependentes de voltagem. O Ca²⁺ entra no terminal em uma fração de milissegundo.",
  },
  {
    t: "Liberação das vesículas",
    d: "O cálcio aciona proteínas como a sinaptotagmina, que fundem vesículas cheias de dopamina com a membrana — a exocitose.",
  },
  {
    t: "Travessia da fenda",
    d: "A dopamina se difunde pela fenda sináptica e também para além dela, alcançando receptores vizinhos — a chamada transmissão de volume.",
  },
  {
    t: "Ligação aos receptores",
    d: "Liga-se a receptores D1-like, que tendem a aumentar o AMPc, e D2-like, que tendem a reduzi-lo. Isso muda a excitabilidade e a plasticidade do neurônio seguinte.",
  },
  {
    t: "Recaptação e regulação",
    d: "O transportador de dopamina (DAT) recolhe a molécula de volta ao terminal: ela é reempacotada pelo VMAT2 ou degradada pela MAO. Autorreceptores D2 freiam novas liberações.",
  },
];

const PARTS: Record<string, { t: string; d: string }> = {
  ves: { t: "Vesícula sináptica", d: "Bolsa de membrana que armazena milhares de moléculas de dopamina, carregadas pelo transportador VMAT2." },
  ca: { t: "Canal de cálcio", d: "Canal dependente de voltagem: abre com a chegada do impulso e deixa o Ca²⁺ entrar, gatilho da liberação." },
  dat: { t: "Transportador de dopamina (DAT)", d: "Recolhe a dopamina da fenda de volta ao neurônio. É o alvo de substâncias como a cocaína e o metilfenidato, que o bloqueiam." },
  auto: { t: "Autorreceptor D2", d: "Receptor no próprio neurônio que libera dopamina: funciona como um termostato, reduzindo a síntese e a liberação." },
  d1: { t: "Receptor D1-like", d: "Acoplado à proteína Gs/olf: tende a aumentar o AMPc e a excitabilidade. Inclui os subtipos D1 e D5." },
  d2: { t: "Receptor D2-like", d: "Acoplado à proteína Gi/o: tende a reduzir o AMPc. Inclui D2, D3 e D4. É o alvo de muitos antipsicóticos." },
};

/* ── geometria (viewBox 1000 × 640) ── */
const PRE =
  "M440 -10C440 54 386 70 310 92C226 116 196 182 210 240C222 292 300 306 500 306C700 306 778 292 790 240C804 182 774 116 690 92C614 70 560 54 560 -10Z";
const POST = "M90 660L90 412C90 380 140 366 210 366L790 366C860 366 910 380 910 412L910 660Z";
const VESICLES = [
  { x: 330, y: 176 },
  { x: 402, y: 124 },
  { x: 476, y: 186 },
  { x: 566, y: 146 },
  { x: 646, y: 196 },
  { x: 372, y: 246 },
  { x: 610, y: 256 },
];
const DOCKED = [
  { x: 452, y: 278 },
  { x: 548, y: 278 },
];
const CA_CHANNELS = [{ x: 372 }, { x: 628 }];
const RECEPTORS = [
  { x: 300, kind: "d1" },
  { x: 420, kind: "d2" },
  { x: 580, kind: "d1" },
  { x: 700, kind: "d2" },
];
const DATS = [
  { x: 256, y: 284 },
  { x: 744, y: 284 },
];
const AUTO = { x: 676, y: 300 };

/* PRNG determinístico — SSR e cliente geram as mesmas posições */
function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

export function Synapse() {
  const root = useRef<HTMLElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const driverRef = useRef<gsap.core.Tween | null>(null);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [part, setPart] = useState<keyof typeof PARTS | null>(null);

  const dots = useMemo(() => {
    const r = rng(7);
    return Array.from({ length: 22 }, (_, i) => {
      const from = DOCKED[i % 2];
      const rec = RECEPTORS[i % RECEPTORS.length];
      const dat = DATS[i % 2];
      return {
        sx: from.x + (r() - 0.5) * 18,
        sy: from.y + (r() - 0.5) * 18,
        mx: 230 + r() * 540,
        my: 318 + r() * 36,
        bx: rec.x + (r() - 0.5) * 22,
        by: 356 - r() * 6,
        rx: dat.x + (r() - 0.5) * 16,
        ry: dat.y - 4 - r() * 10,
        bind: i % 3 !== 2,
      };
    });
  }, []);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const q = gsap.utils.selector(el);
      const reduce = prefersReducedMotion();

      const tl = gsap.timeline({
        paused: true,
        defaults: { ease: "power2.inOut" },
        onUpdate: () => {
          const t = tl.time();
          let s = 0;
          for (let i = 0; i < 6; i++) if (t >= tl.labels[`s${i}`] - 0.001) s = i;
          setStep((p) => (p === s ? p : s));
        },
        onComplete: () => setPlaying(false),
      });

      // estado inicial
      gsap.set(q(".sy-dot"), { autoAlpha: 0 });
      gsap.set(q(".sy-ca-ion"), { autoAlpha: 0 });

      // 1 · impulso
      tl.addLabel("s0", 0)
        .fromTo(q(".sy-ap"), { attr: { cy: -30 }, autoAlpha: 0 }, { attr: { cy: 120 }, autoAlpha: 1, duration: 1.2, ease: "power1.in" }, "s0")
        .to(q(".sy-ap"), { autoAlpha: 0, duration: 0.3 }, ">-0.05")
        .fromTo(q(".sy-pre"), { "--glow": 0 }, { "--glow": 1, duration: 0.5, yoyo: true, repeat: 1 }, "s0+=0.9")
        .fromTo(q(".sy-membrane-pre"), { strokeWidth: 3 }, { strokeWidth: 6, duration: 0.4, yoyo: true, repeat: 1 }, "s0+=1.1");

      // 2 · cálcio
      tl.addLabel("s1", 2.4)
        .to(q(".sy-ca .sy-ca-gate"), { scaleX: 0.25, transformOrigin: "50% 50%", duration: 0.4 }, "s1")
        .fromTo(
          q(".sy-ca-ion"),
          { autoAlpha: 0, attr: { cy: 345 } },
          { autoAlpha: 1, attr: { cy: (i: number) => 240 - (i % 3) * 22 }, duration: 1.2, stagger: 0.07, ease: "power2.out" },
          "s1+=0.2",
        );

      // 3 · exocitose
      tl.addLabel("s2", 4.2)
        .to(q(".sy-docked"), { attr: { cy: 296 }, duration: 0.6, ease: "power2.in" }, "s2")
        .to(q(".sy-docked-da"), { y: 18, duration: 0.6, ease: "power2.in" }, "s2")
        .to(q(".sy-docked-da"), { autoAlpha: 0, duration: 0.2 }, "s2+=0.75")
        .to(q(".sy-docked"), { attr: { ry: 6, rx: 30 }, duration: 0.5 }, "s2+=0.55")
        .to(q(".sy-ca-ion"), { autoAlpha: 0.25, duration: 0.6 }, "s2+=0.4")
        .set(q(".sy-dot"), { autoAlpha: 1, attr: { cx: (i: number) => dots[i].sx, cy: (i: number) => dots[i].sy } }, "s2+=0.8")
        .to(q(".sy-docked"), { autoAlpha: 0, duration: 0.4 }, "s2+=0.9");

      // 4 · difusão
      tl.addLabel("s3", 5.8).to(
        q(".sy-dot"),
        { attr: { cx: (i: number) => dots[i].mx, cy: (i: number) => dots[i].my }, duration: 1.4, stagger: 0.02, ease: "sine.inOut" },
        "s3",
      );

      // 5 · receptores
      tl.addLabel("s4", 7.6)
        .to(
          q(".sy-dot"),
          {
            attr: { cx: (i: number) => (dots[i].bind ? dots[i].bx : dots[i].mx + 30), cy: (i: number) => (dots[i].bind ? dots[i].by : dots[i].my) },
            duration: 0.9,
            stagger: 0.02,
          },
          "s4",
        )
        .to(q(".sy-rec"), { "--on": 1, duration: 0.4, stagger: 0.1 }, "s4+=0.6")
        .fromTo(q(".sy-signal"), { autoAlpha: 0, attr: { r: 10 } }, { autoAlpha: 1, attr: { r: 90 }, duration: 1.2, stagger: 0.15, ease: "power2.out" }, "s4+=0.8")
        .to(q(".sy-signal"), { autoAlpha: 0, duration: 0.5 }, "s4+=1.6");

      // 6 · recaptação
      tl.addLabel("s5", 9.8)
        .to(q(".sy-rec"), { "--on": 0, duration: 0.6 }, "s5+=0.6")
        .to(q(".sy-dot"), { attr: { cx: (i: number) => dots[i].rx, cy: (i: number) => dots[i].ry }, duration: 1.3, stagger: 0.03 }, "s5")
        .to(q(".sy-dat"), { "--on": 1, duration: 0.3, yoyo: true, repeat: 1 }, "s5+=0.9")
        .to(q(".sy-dot"), { attr: { cy: (i: number) => dots[i].ry - 46 }, autoAlpha: 0, duration: 0.8, stagger: 0.02 }, "s5+=1.3")
        .to(q(".sy-auto"), { "--on": 1, duration: 0.4 }, "s5+=1")
        .to(q(".sy-ca .sy-ca-gate"), { scaleX: 1, duration: 0.4 }, "s5+=1.2")
        .to(q(".sy-ca-ion"), { autoAlpha: 0, duration: 0.4 }, "s5+=1")
        .set(q(".sy-docked"), { attr: { cy: 278, rx: 22, ry: 22 } }, "s5+=2")
        .to(q(".sy-docked"), { autoAlpha: 1, duration: 0.5 }, "s5+=2")
        .set(q(".sy-docked-da"), { y: 0 }, "s5+=2")
        .to(q(".sy-docked-da"), { autoAlpha: 1, duration: 0.5 }, "s5+=2.1")
        .to(q(".sy-auto"), { "--on": 0, duration: 0.5 }, "s5+=2.2")
        .addLabel("end", "s5+=2.8");

      tlRef.current = tl;

      if (reduce) {
        tl.progress(1).pause();
        return;
      }

      // vesículas flutuando — vida mesmo parado
      gsap.to(q(".sy-ves"), {
        x: () => gsap.utils.random(-6, 6),
        y: () => gsap.utils.random(-5, 5),
        duration: () => gsap.utils.random(2, 3.4),
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
        stagger: 0.2,
      });

      ScrollTrigger.create({
        trigger: q(".sy__stage")[0],
        start: "top 65%",
        once: true,
        onEnter: () => {
          setPlaying(true);
          tl.play(0);
        },
      });

      gsap.from(q(".sy__head > *"), {
        y: 36,
        autoAlpha: 0,
        stagger: 0.08,
        duration: 1,
        ease: "apple",
        scrollTrigger: { trigger: el, start: "top 70%" },
      });
    },
    { scope: root },
  );

  const goStep = useCallback((i: number) => {
    const tl = tlRef.current;
    if (!tl) return;
    const from = `s${i}`;
    const to = i < 5 ? `s${i + 1}` : "end";
    driverRef.current?.kill();
    tl.pause();
    // monta o estado exato do início do passo e toca só aquele trecho
    tl.seek(from, false);
    setStep(i);
    setPlaying(true);
    driverRef.current = tl.tweenFromTo(from, to, { ease: "none", onComplete: () => setPlaying(false) });
  }, []);

  const togglePlay = () => {
    const tl = tlRef.current;
    if (!tl) return;
    driverRef.current?.kill();
    driverRef.current = null;
    if (playing) {
      tl.pause();
      setPlaying(false);
    } else {
      if (tl.progress() >= 0.999) tl.seek(0);
      tl.play();
      setPlaying(true);
    }
  };

  const hot = (k: keyof typeof PARTS) => ({
    role: "button" as const,
    tabIndex: 0,
    "aria-label": PARTS[k].t,
    onClick: () => setPart(k),
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        setPart(k);
      }
    },
  });

  return (
    <section className="sy" id="sinapse" ref={root} aria-labelledby="sy-title">
      <div className="container">
        <div className="sec-head sy__head">
          <div className="sec-head__left">
            <p className="eyebrow">Capítulo 03 · Funcionamento neural</p>
            <h2 className="section-title" id="sy-title">
              Como a dopamina <em>é liberada</em>
            </h2>
          </div>
          <p className="lead">
            Uma sinapse dopaminérgica em seis etapas. Avance passo a passo ou assista à sequência completa — e clique nas
            estruturas para saber o que cada uma faz.
          </p>
        </div>

        <div className="sy__layout">
          <div className="sy__stage plate">
            <span className="plate__corner plate__corner--tl" />
            <span className="plate__corner plate__corner--tr" />
            <span className="plate__corner plate__corner--bl" />
            <span className="plate__corner plate__corner--br" />
            <span className="sy__tag mono">FIG. 03 · SINAPSE DOPAMINÉRGICA · ESQUEMA</span>

            <svg className="sy__svg" viewBox="0 0 1000 560" role="img" aria-label="Animação de uma sinapse dopaminérgica">
              <defs>
                <radialGradient id="sy-pre-g" cx="50%" cy="35%" r="70%">
                  <stop offset="0" stopColor="#ffffff" />
                  <stop offset="1" stopColor="#efe3c8" />
                </radialGradient>
                <linearGradient id="sy-post-g" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#f6eedb" />
                  <stop offset="1" stopColor="#ffffff" />
                </linearGradient>
                <radialGradient id="sy-ap-g">
                  <stop offset="0" stopColor="#f5a623" stopOpacity="0.95" />
                  <stop offset="1" stopColor="#f5a623" stopOpacity="0" />
                </radialGradient>
                <pattern id="sy-hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                  <line x1="0" y1="0" x2="0" y2="8" stroke="#11141b" strokeWidth="0.6" opacity="0.12" />
                </pattern>
              </defs>

              {/* neurônio pós-sináptico */}
              <path d={POST} fill="url(#sy-post-g)" />
              <path d={POST} fill="url(#sy-hatch)" />
              <path d="M90 412C90 380 140 366 210 366L790 366C860 366 910 380 910 412" className="sy-membrane" />
              <text x="120" y="530" className="ill-text">
                NEURÔNIO PÓS-SINÁPTICO
              </text>
              {RECEPTORS.map((r, i) => (
                <circle key={i} className="sy-signal" cx={r.x} cy={380} r="10" />
              ))}

              {/* receptores */}
              {RECEPTORS.map((r, i) => (
                <g key={i} {...hot(r.kind as "d1" | "d2")} className={`sy-hot${part === r.kind ? " is-on" : ""}`} transform={`translate(${r.x} 366)`}>
                  <g className={`sy-rec sy-rec--${r.kind}`}>
                    {r.kind === "d1" ? (
                      <path d="M-14 -16 L-14 6 Q-14 14 -6 14 L6 14 Q14 14 14 6 L14 -16 L7 -16 L7 2 L-7 2 L-7 -16 Z" />
                    ) : (
                      <path d="M-14 -16 L-6 6 L-6 16 L6 16 L6 6 L14 -16 L6 -16 L0 0 L-6 -16 Z" />
                    )}
                  </g>
                  <text y="40" textAnchor="middle" className="ill-text ill-text--sm">
                    {r.kind.toUpperCase()}
                  </text>
                </g>
              ))}

              {/* fenda */}
              <text x="930" y="340" textAnchor="end" className="ill-text ill-text--sm">
                FENDA ≈ 20 nm
              </text>
              <path d="M940 306v60M934 306h12M934 366h12" className="ill-thin" />

              {/* terminal pré-sináptico */}
              <path d={PRE} className="sy-pre" fill="url(#sy-pre-g)" />
              <path d={PRE} fill="url(#sy-hatch)" />
              <path d="M210 240C222 292 300 306 500 306C700 306 778 292 790 240" className="sy-membrane sy-membrane-pre" />
              <path d="M440 -10C440 54 386 70 310 92C226 116 196 182 210 240M790 240C804 182 774 116 690 92C614 70 560 54 560 -10" className="sy-membrane sy-membrane-side" />
              <text x="590" y="40" className="ill-text">
                TERMINAL PRÉ-SINÁPTICO
              </text>
              <circle className="sy-ap" cx="500" cy="-30" r="46" fill="url(#sy-ap-g)" />

              {/* vesículas */}
              {VESICLES.map((v, i) => (
                <g key={i} {...(i === 2 ? hot("ves") : {})} className={`sy-ves${i === 2 ? ` sy-hot${part === "ves" ? " is-on" : ""}` : ""}`}>
                  <circle cx={v.x} cy={v.y} r="22" className="sy-vesicle" />
                  {[0, 1, 2, 3, 4].map((k) => (
                    <circle key={k} cx={v.x + Math.cos(k * 1.26 + i) * 9} cy={v.y + Math.sin(k * 1.26 + i) * 9} r="3" className="sy-da" />
                  ))}
                </g>
              ))}
              {DOCKED.map((v, i) => (
                <ellipse key={i} className="sy-docked" cx={v.x} cy={v.y} rx="22" ry="22" />
              ))}
              {DOCKED.flatMap((v, i) =>
                [0, 1, 2, 3, 4].map((k) => (
                  <circle key={`${i}-${k}`} className="sy-docked-da" cx={v.x + Math.cos(k * 1.26 + i) * 9} cy={v.y + Math.sin(k * 1.26 + i) * 9} r="3" />
                )),
              )}

              {/* canais de Ca²⁺ */}
              {CA_CHANNELS.map((c, i) => (
                <g key={i} {...hot("ca")} className={`sy-hot sy-ca${part === "ca" ? " is-on" : ""}`} transform={`translate(${c.x} 304)`}>
                  <rect x="-16" y="-14" width="10" height="28" rx="4" className="sy-ca-wall" />
                  <rect x="6" y="-14" width="10" height="28" rx="4" className="sy-ca-wall" />
                  <rect x="-6" y="-12" width="12" height="6" rx="2" className="sy-ca-gate" />
                  <text y="-24" textAnchor="middle" className="ill-text ill-text--sm">
                    Ca²⁺
                  </text>
                </g>
              ))}
              {CA_CHANNELS.flatMap((c, i) =>
                [0, 1, 2, 3, 4].map((k) => (
                  <circle key={`${i}-${k}`} className="sy-ca-ion" cx={c.x + (k - 2) * 9} cy="345" r="4" />
                )),
              )}

              {/* DAT */}
              {DATS.map((d, i) => (
                <g key={i} {...hot("dat")} className={`sy-hot sy-dat${part === "dat" ? " is-on" : ""}`} transform={`translate(${d.x} ${d.y}) rotate(${i ? -28 : 28})`}>
                  <rect x="-11" y="-18" width="22" height="36" rx="11" className="sy-dat-body" />
                  <path d="M0 -10V10" className="sy-dat-core" />
                </g>
              ))}
              <text x="160" y="250" className="ill-text ill-text--sm">
                DAT
              </text>
              <text x="800" y="262" className="ill-text ill-text--sm">
                DAT
              </text>

              {/* autorreceptor D2 */}
              <g {...hot("auto")} className={`sy-hot sy-auto${part === "auto" ? " is-on" : ""}`} transform={`translate(${AUTO.x} ${AUTO.y})`}>
                <path d="M-10 10 L-4 -4 L-4 -12 L4 -12 L4 -4 L10 10 L4 10 L0 0 L-4 10 Z" className="sy-auto-body" />
              </g>

              {/* moléculas de dopamina liberadas */}
              {dots.map((d, i) => (
                <circle key={i} className="sy-dot" cx={d.sx} cy={d.sy} r="4.4" />
              ))}
            </svg>

            <div className="sy__legend mono" aria-hidden>
              <span>
                <i className="sy-l sy-l--da" /> Dopamina
              </span>
              <span>
                <i className="sy-l sy-l--ca" /> Ca²⁺
              </span>
              <span>
                <i className="sy-l sy-l--d1" /> D1-like
              </span>
              <span>
                <i className="sy-l sy-l--d2" /> D2-like
              </span>
            </div>
          </div>

          <div className="sy__side">
            <div className="sy__controls">
              <button className="btn btn--green btn--sm" onClick={togglePlay} aria-pressed={playing}>
                {playing ? <PauseIcon width={16} height={16} /> : <PlayIcon width={16} height={16} />}
                {playing ? "Pausar" : "Assistir sequência"}
              </button>
              <span className="sy__count mono">
                {String(step + 1).padStart(2, "0")} / 06
              </span>
            </div>

            <ol className="sy__steps">
              {STEPS.map((s, i) => (
                <li key={s.t} className={i === step ? "is-on" : i < step ? "is-done" : undefined}>
                  <button onClick={() => goStep(i)} aria-current={i === step ? "step" : undefined}>
                    <span className="sy__n mono">{String(i + 1).padStart(2, "0")}</span>
                    <span className="sy__t">{s.t}</span>
                  </button>
                  <div className="sy__d" aria-hidden={i !== step}>
                    <p>{s.d}</p>
                  </div>
                </li>
              ))}
            </ol>

            <div className={`sy__part${part ? " is-open" : ""}`} aria-live="polite">
              {part ? (
                <>
                  <p className="sy__part-k mono">Estrutura selecionada</p>
                  <strong>{PARTS[part].t}</strong>
                  <p>{PARTS[part].d}</p>
                  <button className="sy__part-x mono" onClick={() => setPart(null)}>
                    fechar
                  </button>
                </>
              ) : (
                <p className="sy__part-hint">
                  <span className="mono">Dica</span> Clique em uma vesícula, nos canais de cálcio, nos receptores, no DAT ou no
                  autorreceptor.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
