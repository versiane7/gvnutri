"use client";

import { useRef } from "react";

import { Molecule } from "@/components/illustrations/Molecule";
import { EVIDENCE_LABEL, type Evidence } from "@/data/brain";
import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/motion";

/** Palavras entre *asteriscos* acendem em verde. */
const STATEMENT =
  "A dopamina não é simplesmente a molécula do prazer. É um sinal que ajuda o cérebro a decidir o que vale a pena *buscar,* *aprender* e *repetir.*";
const WORDS = STATEMENT.split(" ").map((w) => ({ word: w.replace(/\*/g, ""), hot: w.startsWith("*") }));

const ENTRIES: { n: string; title: string; text: string; ev: Evidence }[] = [
  {
    n: "01",
    title: "O que é",
    text: "Um neurotransmissor da família das catecolaminas, produzido a partir do aminoácido tirosina. Também atua fora do cérebro — nos rins, nos vasos sanguíneos e no controle da prolactina pela hipófise.",
    ev: "est",
  },
  {
    n: "02",
    title: "Como age como neurotransmissor",
    text: "É liberada nas sinapses e também de forma mais difusa, alcançando células vizinhas. Atua em cinco receptores, reunidos em duas famílias: D1-like (D1 e D5) e D2-like (D2, D3 e D4). O efeito depende do receptor e da região envolvida.",
    ev: "est",
  },
  {
    n: "03",
    title: "Onde é produzida",
    text: "A maior parte da dopamina cerebral vem de dois núcleos do mesencéfalo: a área tegmental ventral e a substância negra. Há grupos menores no hipotálamo e na retina, com funções próprias.",
    ev: "est",
  },
  {
    n: "04",
    title: "Circuitos de recompensa",
    text: "Neurônios da área tegmental ventral projetam para o núcleo accumbens e o córtex pré-frontal. Eles disparam em rajada quando um resultado é melhor do que o previsto e reduzem a atividade quando é pior — o chamado erro de previsão de recompensa.",
    ev: "est",
  },
  {
    n: "05",
    title: "Motivação, aprendizado e antecipação",
    text: "Com a experiência, a resposta migra da recompensa para a pista que a anuncia. Por isso a antecipação mobiliza tanto. Como os sinais de aprendizado e de motivação se combinam no mesmo sistema ainda é tema de pesquisa ativa.",
    ev: "hip",
  },
  {
    n: "06",
    title: "Comportamento",
    text: "Participa do movimento, da busca por novidade, da persistência e da formação de hábitos. Nunca age sozinha: trabalha com glutamato, GABA, serotonina, opioides endógenos e com o contexto de vida de cada pessoa.",
    ev: "sim",
  },
];

export function Dopamine() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el || prefersReducedMotion()) return;

      gsap.fromTo(
        ".dp__word",
        { opacity: 0.14 },
        {
          opacity: 1,
          stagger: 0.12,
          ease: "none",
          scrollTrigger: { trigger: ".dp__statement", start: "top 82%", end: "bottom 50%", scrub: 0.8 },
        },
      );
      gsap.fromTo(
        ".dp__word.is-hot",
        { color: "#11141b" },
        {
          color: "#9c6500",
          stagger: 0.12,
          ease: "none",
          scrollTrigger: { trigger: ".dp__statement", start: "top 65%", end: "bottom 45%", scrub: 0.8 },
        },
      );

      gsap
        .timeline({ scrollTrigger: { trigger: ".dp__mol", start: "top 75%" } })
        .from(".dp__mol .mol-bond", { drawSVG: "0%", duration: 1.4, stagger: 0.08, ease: "power2.inOut" })
        .from(".dp__mol .mol-atom, .dp__mol .mol-n", { autoAlpha: 0, scale: 0.6, transformOrigin: "50% 50%", duration: 0.6, stagger: 0.08, ease: "back.out(2)" }, 0.9)
        .from(".dp__mol .mol-dim, .dp__mol .mol-cap", { autoAlpha: 0, duration: 0.8, stagger: 0.04 }, 1.2)
        .from(".dp__synth > *", { autoAlpha: 0, x: -14, duration: 0.7, stagger: 0.08, ease: "apple" }, 1.3);

      gsap.utils.toArray<HTMLElement>(".dp__entry").forEach((entry) => {
        gsap.from(entry.children, {
          y: 30,
          autoAlpha: 0,
          duration: 1,
          stagger: 0.07,
          ease: "apple",
          scrollTrigger: { trigger: entry, start: "top 86%" },
        });
        gsap.from(entry, {
          "--rule": 0,
          duration: 1.4,
          ease: "power2.inOut",
          scrollTrigger: { trigger: entry, start: "top 90%" },
        });
      });
    },
    { scope: root },
  );

  return (
    <section className="dp" id="dopamina" ref={root} aria-labelledby="dp-title">
      <div className="container">
        <p className="eyebrow" id="sobre">
          Capítulo 01 · A molécula
        </p>
        <h2 className="dp__statement" id="dp-title">
          {WORDS.map((w, i) => (
            <span key={i} className={`dp__word${w.hot ? " is-hot" : ""}`}>
              {w.word}{" "}
            </span>
          ))}
        </h2>
      </div>

      <div className="container dp__grid">
        <aside className="dp__aside">
          <div className="dp__sticky">
            <figure className="dp__plate plate">
              <span className="plate__corner plate__corner--tl" />
              <span className="plate__corner plate__corner--br" />
              <span className="dp__plate-tag mono">FIG. 02 · C₈H₁₁NO₂</span>
              <Molecule className="dp__mol" />
              <figcaption className="mono">3,4-di-hidroxifeniletilamina · massa molar ≈ 153 g/mol</figcaption>
            </figure>

            <ol className="dp__synth" aria-label="Síntese da dopamina">
              <li>
                <b>Tirosina</b>
                <span>aminoácido da dieta e do fígado</span>
              </li>
              <li className="dp__enz">
                <i aria-hidden />
                <span>tirosina hidroxilase · etapa limitante</span>
              </li>
              <li>
                <b>L-DOPA</b>
                <span>precursora — usada no tratamento do Parkinson</span>
              </li>
              <li className="dp__enz">
                <i aria-hidden />
                <span>DOPA descarboxilase</span>
              </li>
              <li className="is-final">
                <b>Dopamina</b>
                <span>armazenada em vesículas pelo VMAT2</span>
              </li>
            </ol>
          </div>
        </aside>

        <div className="dp__entries">
          {ENTRIES.map((e) => (
            <article className="dp__entry" key={e.n}>
              <span className="dp__n mono">{e.n}</span>
              <h3>{e.title}</h3>
              <p>{e.text}</p>
              <span className={`ev ev--${e.ev}`}>{EVIDENCE_LABEL[e.ev]}</span>
            </article>
          ))}

          <blockquote className="dp__myth">
            <p className="dp__myth-k mono">Correção de um mito</p>
            <p className="dp__myth-q">
              “Querer” não é o mesmo que “gostar”.
            </p>
            <p>
              Experimentos — em grande parte com animais — mostram que reduzir a dopamina diminui o esforço para obter
              uma recompensa, mas preserva as reações de prazer a ela. O prazer em si depende mais de sistemas opioides e
              endocanabinoides em pontos específicos do cérebro.
            </p>
            <cite className="mono">Berridge &amp; Robinson, 1998 · Berridge &amp; Kringelbach, 2015</cite>
          </blockquote>
        </div>
      </div>
    </section>
  );
}
