"use client";

import { useRef, useState } from "react";

import { BrainSagittal } from "@/components/illustrations/BrainSagittal";
import {
  BrainLateral,
  CoronalSection,
  MidbrainSection,
  NeuralNetwork,
  PFC_AREAS,
  RC_INFO,
  RewardCircuit,
} from "@/components/illustrations/Plates";
import { EVIDENCE_LABEL, REGIONS, regionById, type Evidence, type RegionId } from "@/data/brain";
import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/motion";

const ROMAN = ["I", "II", "III", "IV", "V", "VI"];

const PLATES: { title: string; sub: string; lead: string; points: string[]; ev: Evidence; hint?: string }[] = [
  {
    title: "Sistema dopaminérgico",
    sub: "Corte sagital · cinco estruturas e três vias",
    lead: "Dois pequenos núcleos do mesencéfalo enviam axônios para regiões distantes. Clique em cada estrutura para ler sua função.",
    points: [
      "Via mesolímbica: ATV → núcleo accumbens",
      "Via mesocortical: ATV → córtex pré-frontal",
      "Via nigroestriatal: substância negra → estriado dorsal",
    ],
    ev: "est",
    hint: "Clique nas regiões ou nas legendas",
  },
  {
    title: "Redes neurais",
    sub: "Neurônios, dendritos, axônios e sinapses",
    lead: "Cada neurônio dopaminérgico tem um axônio extremamente ramificado, com centenas de milhares de varicosidades — pontos de liberação espalhados ao longo do trajeto.",
    points: [
      "Dendritos recebem sinais; o axônio os transmite",
      "Varicosidades liberam dopamina ao longo do axônio",
      "Os pulsos verdes indicam a propagação do sinal",
    ],
    ev: "est",
  },
  {
    title: "Circuito de recompensa",
    sub: "Esquema funcional · alças entre estruturas",
    lead: "A recompensa não mora em um único lugar. É o resultado de alças entre o mesencéfalo, o estriado ventral, o córtex e o sistema límbico.",
    points: [
      "Verde: dopamina · Grafite: glutamato · Barra: GABA",
      "O accumbens integra contexto, emoção e planos",
      "Clique em um nó para destacar suas conexões",
    ],
    ev: "sim",
    hint: "Clique nos nós",
  },
  {
    title: "Córtex pré-frontal",
    sub: "Vista lateral · subdivisões funcionais",
    lead: "A região mais anterior do lobo frontal participa do planejamento, da tomada de decisões e do controle cognitivo — e recebe dopamina pela via mesocortical.",
    points: [
      "Memória de trabalho depende de receptores D1",
      "Relação em U invertido com os níveis de dopamina",
      "O córtex pré-frontal medial fica na face interna (não visível aqui)",
    ],
    ev: "est",
    hint: "Clique nas áreas coloridas",
  },
  {
    title: "Núcleo accumbens",
    sub: "Corte coronal · estriado ventral",
    lead: "Localizado onde o caudado e o putâmen se encontram, abaixo do ventrículo lateral. Transforma pistas e expectativas em disposição para agir.",
    points: [
      "Core (núcleo): ligado à aprendizagem de pistas e ações",
      "Shell (concha): ligado a respostas motivacionais e hedônicas",
      "A dopamina aqui modula o esforço, mais que o prazer",
    ],
    ev: "est",
  },
  {
    title: "Área tegmental ventral",
    sub: "Corte axial do mesencéfalo",
    lead: "Na base do mesencéfalo, entre os pedúnculos cerebrais, ficam os neurônios A10 (ATV) e A9 (substância negra). Suas projeções sobem até o estriado e o córtex.",
    points: [
      "ATV: origem das vias mesolímbica e mesocortical",
      "A ATV também contém neurônios GABAérgicos e glutamatérgicos",
      "Substância negra: origem da via nigroestriatal",
    ],
    ev: "est",
    hint: "Clique na ATV ou na substância negra",
  },
];

const MID_INFO: Record<string, string> = {
  vta: regionById("vta").body,
  sn: regionById("sn").body,
};

export function Atlas() {
  const root = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [plate, setPlate] = useState(0);
  const [region, setRegion] = useState<RegionId | null>("vta");
  const [rc, setRc] = useState<keyof typeof RC_INFO | null>(null);
  const [pfc, setPfc] = useState<string | null>(null);
  const [mid, setMid] = useState<string | null>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el || prefersReducedMotion()) return;
      gsap.from(".at__head > *, .at__index li", {
        y: 30,
        autoAlpha: 0,
        stagger: 0.05,
        duration: 1,
        ease: "apple",
        scrollTrigger: { trigger: el, start: "top 70%" },
      });
    },
    { scope: root },
  );

  /* prancha II: potenciais de ação correndo pelos axônios */
  useGSAP(
    () => {
      const st = stageRef.current;
      if (!st || plate !== 1 || prefersReducedMotion()) return;
      st.querySelectorAll<SVGCircleElement>(".nn-spike").forEach((dot, i) => {
        const path = st.querySelector<SVGPathElement>(`[data-axon="${i}"]`);
        if (!path) return;
        gsap.set(dot, { autoAlpha: 0 });
        gsap
          .timeline({ repeat: -1, delay: i * 0.45, repeatDelay: 0.8 + (i % 3) * 0.4 })
          .to(dot, { duration: 1.6, ease: "power1.in", motionPath: { path, align: path, alignOrigin: [0.5, 0.5] } })
          .to(dot, { autoAlpha: 1, duration: 0.2 }, 0)
          .to(dot, { autoAlpha: 0, scale: 2.4, transformOrigin: "50% 50%", duration: 0.35 }, 1.5)
          .set(dot, { scale: 1 });
      });
    },
    { scope: stageRef, dependencies: [plate], revertOnUpdate: true },
  );

  /* troca de prancha: a nova sobe com um véu, as linhas se desenham */
  const show = (i: number) => {
    if (i === plate) return;
    const st = stageRef.current;
    setPlate(i);
    if (!st || prefersReducedMotion()) return;
    requestAnimationFrame(() => {
      const svg = st.querySelector("svg");
      gsap.fromTo(st, { clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0% 0 0 0)", duration: 0.9, ease: "expo.out" });
      if (svg) {
        gsap.from(svg.querySelectorAll(".ill-line, .bs-outline, .ill-lead, .bs-label__line, .nn-axon"), {
          drawSVG: "0%",
          duration: 1.2,
          stagger: 0.01,
          ease: "power2.inOut",
          clearProps: "all",
        });
      }
      gsap.from(".at__read > *", { y: 16, autoAlpha: 0, duration: 0.7, stagger: 0.05, ease: "apple", clearProps: "all" });
    });
  };

  const P = PLATES[plate];
  const r = region ? regionById(region) : null;
  const pfcArea = PFC_AREAS.find((a) => a.id === pfc);

  return (
    <section className="at" id="cerebro" ref={root} aria-labelledby="at-title">
      <div className="container">
        <div className="sec-head at__head">
          <div className="sec-head__left">
            <p className="eyebrow">Capítulo 04 · Galeria científica</p>
            <h2 className="section-title" id="at-title">
              O cérebro <em>em funcionamento</em>
            </h2>
          </div>
          <p className="lead">
            Seis pranchas desenhadas para este atlas: da anatomia das vias dopaminérgicas à escala de neurônios e sinapses.
            Esquemas didáticos, com proporções simplificadas.
          </p>
        </div>

        <div className="at__layout">
          <ol className="at__index" aria-label="Pranchas">
            {PLATES.map((p, i) => (
              <li key={p.title}>
                <button className={i === plate ? "is-on" : undefined} aria-pressed={i === plate} onClick={() => show(i)}>
                  <span className="at__roman mono">{ROMAN[i]}</span>
                  <span className="at__name">{p.title}</span>
                  <span className="at__bar" aria-hidden />
                </button>
              </li>
            ))}
          </ol>

          <figure className="at__plate plate">
            <span className="plate__corner plate__corner--tl" />
            <span className="plate__corner plate__corner--tr" />
            <span className="plate__corner plate__corner--bl" />
            <span className="plate__corner plate__corner--br" />
            <header className="at__plate-head">
              <span className="mono">PRANCHA {ROMAN[plate]}</span>
              <span className="mono at__plate-sub">{P.sub}</span>
            </header>
            <div className="at__stage" ref={stageRef}>
              {plate === 0 && (
                <BrainSagittal className="at__svg" active={region} onSelect={setRegion} focus={region ? [region] : undefined} />
              )}
              {plate === 1 && <NeuralNetwork className="at__svg at__nn" />}
              {plate === 2 && <RewardCircuit className="at__svg" active={rc} onSelect={(k) => setRc((c) => (c === k ? null : k))} />}
              {plate === 3 && <BrainLateral className="at__svg" active={pfc} onSelect={(k) => setPfc((c) => (c === k ? null : k))} />}
              {plate === 4 && <CoronalSection className="at__svg" />}
              {plate === 5 && <MidbrainSection className="at__svg" active={mid} onSelect={(k) => setMid((c) => (c === k ? null : k))} />}
            </div>
            {P.hint && <figcaption className="at__hint mono">↳ {P.hint}</figcaption>}
          </figure>

          <div className="at__read" aria-live="polite">
            <p className="at__k mono">
              {ROMAN[plate]} / VI
            </p>
            <h3>{P.title}</h3>
            <p className="at__lead">{P.lead}</p>
            <ul className="at__points">
              {P.points.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
            <span className={`ev ev--${P.ev}`}>{EVIDENCE_LABEL[P.ev]}</span>

            {plate === 0 && r && (
              <div className="at__detail" key={r.id}>
                <p className="mono">{r.latin}</p>
                <strong>{r.name}</strong>
                <p>{r.body}</p>
                <span className="at__path mono">{r.pathway}</span>
                <div className="at__chips">
                  {REGIONS.map((x) => (
                    <button key={x.id} className={x.id === region ? "is-on" : undefined} onClick={() => setRegion(x.id)}>
                      {x.short}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {plate === 2 && rc && (
              <div className="at__detail" key={rc}>
                <p className="mono">Nó selecionado</p>
                <p>{RC_INFO[rc]}</p>
              </div>
            )}
            {plate === 3 && pfcArea && (
              <div className="at__detail" key={pfcArea.id}>
                <strong>{pfcArea.name}</strong>
                <p>{pfcArea.fn}</p>
              </div>
            )}
            {plate === 5 && mid && (
              <div className="at__detail" key={mid}>
                <strong>{mid === "vta" ? "Área tegmental ventral" : "Substância negra"}</strong>
                <p>{MID_INFO[mid]}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
