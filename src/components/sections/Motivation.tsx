"use client";

import { useMemo, useRef, useState } from "react";

import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/motion";

/* ── Fig. A — erro de previsão de recompensa (esquema) ── */
const BINS = 44;
const CUE = 14;
const REW = 30;
function bars(kind: "surprise" | "predicted" | "omitted") {
  let seed = kind.length * 977;
  const r = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  return Array.from({ length: BINS }, (_, i) => {
    let h = 4 + r() * 5;
    const atCue = i >= CUE && i <= CUE + 2;
    const atRew = i >= REW && i <= REW + 2;
    if (kind === "surprise" && atRew) h = 26 + r() * 10;
    if (kind !== "surprise" && atCue) h = 26 + r() * 10;
    if (kind === "omitted" && i >= REW && i <= REW + 3) h = 0.6;
    return h;
  });
}
const RPE_ROWS = [
  { k: "surprise" as const, t: "Recompensa inesperada", d: "Melhor que o previsto → rajada na recompensa" },
  { k: "predicted" as const, t: "Recompensa prevista pela pista", d: "Resposta migra para a pista; nada muda na recompensa" },
  { k: "omitted" as const, t: "Recompensa prevista, mas omitida", d: "Pior que o previsto → pausa no momento esperado" },
];

/* ── Fig. B — desconto temporal (hiperbólico, ilustrativo) ── */
const K = 0.05;
const MAXD = 90;
const value = (d: number) => 100 / (1 + K * d);
const gx = (d: number) => 50 + (d / MAXD) * 410;
const gy = (v: number) => 210 - (v / 100) * 170;

const QA = [
  {
    q: "Por que começamos determinadas atividades?",
    a: "Porque o cérebro estima o valor esperado delas — combinando a recompensa prevista, o custo do esforço e o estado do momento. A dopamina sinaliza esse valor e ajusta a disposição para começar.",
  },
  {
    q: "Por que algumas recompensas parecem mais atraentes?",
    a: "Recompensas imediatas, certas e salientes pesam mais. O valor subjetivo cai com o atraso e com a incerteza, e pistas associadas à recompensa ganham “saliência de incentivo”.",
  },
  {
    q: "Por que a antecipação influencia nossas decisões?",
    a: "Depois do aprendizado, o sinal dopaminérgico acontece na pista, não na recompensa. A expectativa passa a orientar a escolha — às vezes mais do que a própria experiência.",
  },
  {
    q: "Como o cérebro aprende com experiências anteriores?",
    a: "Comparando o que esperava com o que obteve. Esse erro de previsão atualiza o valor de pistas e ações — o mesmo princípio do aprendizado por reforço usado em inteligência artificial.",
  },
  {
    q: "Por que a motivação varia conforme o contexto?",
    a: "Fome, sono, estresse, humor e ambiente mudam o valor atribuído às recompensas e o custo percebido do esforço. A mesma tarefa pode parecer fácil num dia e impossível no outro.",
  },
];

export function Motivation() {
  const root = useRef<HTMLElement>(null);
  const [delay, setDelay] = useState(30);
  const rows = useMemo(() => RPE_ROWS.map((r) => ({ ...r, bars: bars(r.k) })), []);

  const curve = useMemo(() => {
    let d = "";
    for (let i = 0; i <= MAXD; i += 1) d += `${i ? "L" : "M"}${gx(i).toFixed(1)} ${gy(value(i)).toFixed(1)}`;
    return d;
  }, []);

  useGSAP(
    () => {
      const el = root.current;
      if (!el || prefersReducedMotion()) return;
      gsap.from(".mv__head > *", {
        y: 36,
        autoAlpha: 0,
        stagger: 0.08,
        duration: 1,
        ease: "apple",
        scrollTrigger: { trigger: el, start: "top 72%" },
      });
      gsap.utils.toArray<HTMLElement>(".mv__rpe-row").forEach((row) => {
        gsap.from(row.querySelectorAll(".mv__bar"), {
          scaleY: 0,
          transformOrigin: "50% 100%",
          duration: 0.6,
          stagger: 0.012,
          ease: "power2.out",
          scrollTrigger: { trigger: row, start: "top 85%" },
        });
      });
      gsap.from(".mv__curve, .mv__u", {
        drawSVG: "0%",
        duration: 1.8,
        ease: "power2.inOut",
        scrollTrigger: { trigger: ".mv__figs", start: "top 70%" },
      });
      gsap.from(".mv__qa li", {
        y: 24,
        autoAlpha: 0,
        stagger: 0.07,
        duration: 0.9,
        ease: "apple",
        scrollTrigger: { trigger: ".mv__qa", start: "top 85%" },
      });
    },
    { scope: root },
  );

  const v = value(delay);

  return (
    <section className="mv" id="motivacao" ref={root} aria-labelledby="mv-title">
      <div className="container">
        <div className="sec-head mv__head">
          <div className="sec-head__left">
            <p className="eyebrow">Capítulo 08 · Motivação</p>
            <h2 className="section-title" id="mv-title">
              Como funciona <em>a motivação</em>
            </h2>
          </div>
          <p className="lead">
            Três gráficos para entender por que começamos, por que algumas recompensas atraem mais e por que o “ponto ideal”
            de dopamina não é o máximo.
          </p>
        </div>

        <div className="mv__figs">
          {/* A */}
          <figure className="mv__fig mv__fig--rpe">
            <header>
              <span className="mono">FIG. A</span>
              <h3>Erro de previsão de recompensa</h3>
            </header>
            <div className="mv__rpe">
              {rows.map((row) => (
                <div className="mv__rpe-row" key={row.k}>
                  <div className="mv__rpe-t">
                    <b>{row.t}</b>
                    <span>{row.d}</span>
                  </div>
                  <svg viewBox="0 0 460 70" className="mv__rpe-svg" aria-hidden>
                    <path d="M0 62H460" className="mv__base" />
                    {row.k !== "surprise" && <path d={`M${CUE * 10 + 6} 4V66`} className="mv__mark" />}
                    <path d={`M${REW * 10 + 6} 4V66`} className="mv__mark mv__mark--r" />
                    {row.bars.map((h, i) => (
                      <rect key={i} x={i * 10 + 2} y={62 - h} width="7" height={h} className={`mv__bar${h > 20 ? " is-peak" : ""}`} />
                    ))}
                  </svg>
                </div>
              ))}
              <div className="mv__rpe-axis mono" aria-hidden>
                <span style={{ left: `${((CUE * 10 + 6) / 460) * 100}%` }}>PISTA</span>
                <span style={{ left: `${((REW * 10 + 6) / 460) * 100}%` }}>RECOMPENSA</span>
              </div>
            </div>
            <figcaption className="mono">Atividade de neurônios dopaminérgicos · esquema baseado em Schultz, Dayan &amp; Montague, 1997</figcaption>
          </figure>

          {/* B */}
          <figure className="mv__fig mv__fig--disc">
            <header>
              <span className="mono">FIG. B</span>
              <h3>Quanto vale esperar?</h3>
            </header>
            <svg viewBox="0 0 480 250" className="mv__disc-svg" role="img" aria-label={`Valor subjetivo de R$ 100 após ${delay} dias: cerca de R$ ${Math.round(v)}`}>
              <path d="M50 30V210H470" className="mv__axis" />
              {[0, 30, 60, 90].map((d) => (
                <g key={d}>
                  <path d={`M${gx(d)} 210v6`} className="mv__axis" />
                  <text x={gx(d)} y="232" textAnchor="middle" className="mv__tick">
                    {d}d
                  </text>
                </g>
              ))}
              {[100, 50].map((val) => (
                <text key={val} x="42" y={gy(val) + 4} textAnchor="end" className="mv__tick">
                  {val}
                </text>
              ))}
              <path d={curve} className="mv__curve" />
              <path d={`M${gx(delay)} 210V${gy(v)}H50`} className="mv__guide" />
              <circle cx={gx(delay)} cy={gy(v)} r="7" className="mv__pt" />
            </svg>
            <div className="mv__ctrl">
              <label htmlFor="mv-delay">
                Atraso: <b>{delay} dias</b>
              </label>
              <input id="mv-delay" type="range" min={0} max={MAXD} value={delay} onChange={(e) => setDelay(Number(e.target.value))} />
              <p className="mv__read">
                R$ 100 daqui a {delay} dias “parecem” <b>R$ {Math.round(v)}</b> hoje
              </p>
            </div>
            <figcaption className="mono">Curva hiperbólica ilustrativa (k = 0,05/dia). O ritmo de desconto varia muito entre pessoas · Kable &amp; Glimcher, 2007</figcaption>
          </figure>

          {/* C */}
          <figure className="mv__fig mv__fig--u">
            <header>
              <span className="mono">FIG. C</span>
              <h3>O ponto ideal não é o máximo</h3>
            </header>
            <svg viewBox="0 0 480 250" className="mv__u-svg" role="img" aria-label="Curva em U invertido entre dopamina e desempenho cognitivo">
              <path d="M50 30V210H470" className="mv__axis" />
              <path d="M70 196C150 196 190 52 260 52C330 52 370 196 450 196" className="mv__u" />
              <circle cx="260" cy="52" r="7" className="mv__pt" />
              <text x="260" y="36" textAnchor="middle" className="mv__tick mv__tick--g">
                desempenho ótimo
              </text>
              <text x="100" y="160" textAnchor="middle" className="mv__tick">
                pouca
              </text>
              <text x="420" y="160" textAnchor="middle" className="mv__tick">
                excesso
              </text>
              <text x="260" y="234" textAnchor="middle" className="mv__tick">
                nível de dopamina no córtex pré-frontal →
              </text>
              <text x="30" y="120" className="mv__tick" transform="rotate(-90 30 120)" textAnchor="middle">
                memória de trabalho
              </text>
            </svg>
            <p className="mv__note">
              O ponto ótimo varia entre pessoas e tarefas — por isso a mesma intervenção pode ajudar uma pessoa e atrapalhar
              outra.
            </p>
            <figcaption className="mono">Esquema · Cools &amp; D’Esposito, 2011</figcaption>
          </figure>
        </div>

        <ol className="mv__qa">
          {QA.map((x, i) => (
            <li key={x.q}>
              <span className="mono">{String(i + 1).padStart(2, "0")}</span>
              <div>
                <h3>{x.q}</h3>
                <p>{x.a}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
