"use client";

import { useEffect, useRef, useState } from "react";

import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/motion";

const STEPS = [
  {
    t: "Estímulo",
    d: "Algo no ambiente chama a atenção: um som, uma imagem, um cheiro, uma ideia.",
    da: "Estímulos novos ou salientes podem gerar uma breve resposta dopaminérgica antes mesmo de o cérebro saber se são bons.",
  },
  {
    t: "Antecipação",
    d: "Se o estímulo já foi associado a algo bom, ele passa a prever uma recompensa.",
    da: "Neurônios dopaminérgicos disparam diante da pista preditiva — o sinal migra da recompensa para a pista.",
  },
  {
    t: "Motivação",
    d: "A expectativa se converte em disposição para investir tempo e esforço.",
    da: "A dopamina no núcleo accumbens regula quanto esforço estamos dispostos a gastar por um resultado.",
  },
  {
    t: "Ação",
    d: "O comportamento acontece: buscar, pedir, clicar, treinar, estudar.",
    da: "No estriado dorsal, a dopamina participa da seleção e do vigor das ações.",
  },
  {
    t: "Resultado",
    d: "A consequência chega — melhor, igual ou pior do que o esperado.",
    da: "Surge o erro de previsão: rajada se for melhor, nenhuma mudança se for igual, pausa se for pior.",
  },
  {
    t: "Aprendizado",
    d: "O cérebro atualiza o valor da pista e da ação para a próxima vez.",
    da: "O sinal de erro ajusta a força das sinapses entre córtex e estriado, guiando escolhas futuras.",
  },
];

const R = 230;
const C = 300;
const pt = (i: number, r = R) => {
  const a = ((-90 + i * 60) * Math.PI) / 180;
  return { x: C + r * Math.cos(a), y: C + r * Math.sin(a) };
};
function arc(i: number) {
  const gap = 15; // graus livres em volta de cada nó
  const a0 = ((-90 + i * 60 + gap) * Math.PI) / 180;
  const a1 = ((-90 + (i + 1) * 60 - gap) * Math.PI) / 180;
  return `M${C + R * Math.cos(a0)} ${C + R * Math.sin(a0)}A${R} ${R} 0 0 1 ${C + R * Math.cos(a1)} ${C + R * Math.sin(a1)}`;
}

export function Cycle() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(true);
  const visible = useRef(false);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      ScrollTrigger.create({
        trigger: el,
        start: "top 60%",
        end: "bottom 30%",
        onToggle: (self) => (visible.current = self.isActive),
      });
      if (prefersReducedMotion()) return;
      const tl = gsap.timeline({ scrollTrigger: { trigger: ".cy__dial", start: "top 75%" } });
      tl.from(".cy__arc", { drawSVG: "0%", duration: 0.8, stagger: 0.12, ease: "power2.inOut" })
        .from(".cy__node", { scale: 0, transformOrigin: "50% 50%", duration: 0.6, stagger: 0.1, ease: "back.out(2)" }, 0.1)
        .from(".cy__center > *", { y: 16, autoAlpha: 0, duration: 0.8, stagger: 0.06, ease: "apple" }, 0.6);
      gsap.from(".cy__head > *", {
        y: 36,
        autoAlpha: 0,
        stagger: 0.08,
        duration: 1,
        ease: "apple",
        scrollTrigger: { trigger: el, start: "top 75%" },
      });
      /* órbita contínua — o "pulso" que percorre o ciclo */
      gsap.to(".cy__orbit", { rotation: 360, svgOrigin: `${C} ${C}`, duration: 12, repeat: -1, ease: "none" });
    },
    { scope: root },
  );

  /* avança sozinho enquanto visível, até o visitante interagir */
  useEffect(() => {
    if (!auto || prefersReducedMotion()) return;
    const id = window.setInterval(() => {
      if (visible.current && !document.hidden) setActive((a) => (a + 1) % 6);
    }, 4200);
    return () => window.clearInterval(id);
  }, [auto]);

  const pick = (i: number) => {
    setAuto(false);
    setActive(i);
  };

  const s = STEPS[active];

  return (
    <section className="cy" id="ciclo" ref={root} aria-labelledby="cy-title">
      <div className="container cy__grid">
        <div className="cy__head">
          <p className="eyebrow">Capítulo 06 · O ciclo da recompensa</p>
          <h2 className="section-title" id="cy-title">
            Do estímulo <em>ao aprendizado</em>
          </h2>
          <p className="lead">
            A dopamina não aparece só no final, quando a recompensa chega. Ela participa de etapas diferentes do ciclo —
            e é no erro entre o esperado e o obtido que o cérebro aprende.
          </p>
          <ol className="cy__list">
            {STEPS.map((st, i) => (
              <li key={st.t}>
                <button className={i === active ? "is-on" : undefined} onClick={() => pick(i)} aria-pressed={i === active}>
                  <span className="mono">{String(i + 1).padStart(2, "0")}</span> {st.t}
                </button>
              </li>
            ))}
          </ol>
        </div>

        <div className="cy__dial">
          <svg viewBox="-130 0 860 600" className="cy__svg" role="group" aria-label="Ciclo da recompensa em seis etapas">
            <circle cx={C} cy={C} r={R} className="cy__track" />
            {STEPS.map((_, i) => (
              <path key={i} d={arc(i)} className={`cy__arc${i === active ? " is-on" : ""}`} markerEnd="url(#cy-arrow)" />
            ))}
            <defs>
              <marker id="cy-arrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="8" markerHeight="8" orient="auto">
                <path d="M0 1L9 5L0 9" className="cy__arrow" />
              </marker>
            </defs>
            <g className="cy__orbit">
              <circle cx={C} cy={C - R} r="6" className="cy__pulse" />
            </g>
            {STEPS.map((st, i) => {
              const p = pt(i);
              // rótulos ao lado dos nós laterais, acima/abaixo dos nós do eixo vertical
              const dxc = p.x - C;
              const side = Math.abs(dxc) > 20 ? Math.sign(dxc) : 0;
              const lp = side ? { x: p.x + side * 44, y: p.y + 1 } : { x: p.x, y: p.y + (p.y < C ? -46 : 56) };
              const anchor = side > 0 ? "start" : side < 0 ? "end" : "middle";
              return (
                <g
                  key={st.t}
                  className={`cy__node${i === active ? " is-on" : ""}`}
                  role="button"
                  tabIndex={0}
                  aria-label={`${i + 1}. ${st.t}`}
                  aria-pressed={i === active}
                  onClick={() => pick(i)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      pick(i);
                    }
                  }}
                >
                  <circle cx={p.x} cy={p.y} r="30" className="cy__dot" />
                  <text x={p.x} y={p.y + 5} textAnchor="middle" className="cy__n">
                    {String(i + 1).padStart(2, "0")}
                  </text>
                  <text x={lp.x} y={lp.y + 5} textAnchor={anchor} className="cy__label">
                    {st.t}
                  </text>
                </g>
              );
            })}
          </svg>

          <div className="cy__center" aria-live="polite" key={active}>
            <p className="mono cy__k">Etapa {String(active + 1).padStart(2, "0")}</p>
            <h3>{s.t}</h3>
            <p>{s.d}</p>
            <p className="cy__da">
              <b className="mono">Papel da dopamina</b>
              {s.da}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
