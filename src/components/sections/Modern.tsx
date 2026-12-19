"use client";

import { useRef, useState } from "react";

import { PlusIcon } from "@/components/ui/Icons";
import { EVIDENCE_LABEL, type Evidence } from "@/data/brain";
import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/motion";

const ROWS: { t: string; d: string; ev: Evidence; act: string }[] = [
  {
    t: "Uso excessivo de redes sociais",
    d: "Rolagem infinita, notificações e métricas sociais favorecem checagens frequentes. O problema não é a dopamina em si, mas um ambiente otimizado para capturar atenção — e que se aproveita de mecanismos normais de aprendizado.",
    ev: "sim",
    act: "Observe quando e por que você abre o aplicativo. Gatilhos como tédio e espera costumam se repetir.",
  },
  {
    t: "Consumo frequente de conteúdos curtos",
    d: "Vídeos curtos entregam novidade a cada poucos segundos, com recompensas imprevisíveis. A pesquisa sobre efeitos na atenção é recente e os resultados ainda são mistos.",
    ev: "hip",
    act: "Experimente consumir em blocos com hora para terminar, em vez de pausas abertas ao longo do dia.",
  },
  {
    t: "Jogos e recompensas variáveis",
    d: "Caixas de recompensa e prêmios aleatórios usam esquemas de reforço variável, conhecidos há décadas por produzir respostas persistentes. Alguns países passaram a regulá-los.",
    ev: "est",
    act: "Desconfie de mecânicas que pedem para “tentar mais uma vez” — sobretudo quando envolvem dinheiro.",
  },
  {
    t: "Alimentação altamente palatável",
    d: "Produtos que combinam açúcar, gordura e sal em proporções raras na natureza tendem a ganhar forte valor de incentivo. Num ensaio controlado, dietas ultraprocessadas levaram a cerca de 500 kcal a mais por dia.",
    ev: "est",
    act: "Planeje refeições e reduza a exposição a pistas — o que fica à vista tende a ser consumido.",
  },
  {
    t: "Busca constante por novidades",
    d: "A novidade ativa o sistema dopaminérgico e favorece a exploração, algo útil para aprender. Em excesso, pode fragmentar a atenção entre muitas fontes e dificultar o aprofundamento.",
    ev: "sim",
    act: "Reserve tempo para aprofundar uma coisa de cada vez; a curiosidade rende mais com continuidade.",
  },
  {
    t: "Comportamentos compulsivos",
    d: "Quando um comportamento persiste apesar de consequências negativas, entram em jogo hábitos muito fortes, estresse e menor controle pré-frontal. Condições como o transtorno do jogo de apostas são reconhecidas clinicamente e têm tratamento.",
    ev: "est",
    act: "Se há prejuízo no trabalho, nas relações ou na saúde, procure um profissional. Não é falta de força de vontade.",
  },
];

const MYTHS = [
  {
    myth: "“As telas destroem os receptores de dopamina.”",
    fact: "Não há evidência de que o uso comum de telas “destrua” receptores. Em algumas condições — principalmente no uso de drogas — observam-se adaptações, como menor disponibilidade de receptores D2, que podem se modificar com o tempo.",
  },
  {
    myth: "“Um detox de dopamina reseta o cérebro.”",
    fact: "Não é possível — nem desejável — zerar a dopamina: ela é necessária para se mover, aprender e manter o foco. Pausas de estímulos podem ajudar a perceber hábitos, mas por mecanismos comportamentais, não por um “reset” químico.",
  },
];

/* esquemas de reforço — curvas acumuladas conceituais (Ferster & Skinner, 1957) */
const FIXED = "M40 210L70 205L76 170L106 166L112 132L142 128L148 96L178 92L184 60L214 56L220 26";
const VARIABLE = "M40 210L60 190L72 176L86 160L104 142L118 128L130 112L148 96L162 80L178 64L196 46L212 32L226 20";

export function Modern() {
  const root = useRef<HTMLElement>(null);
  const [open, setOpen] = useState<number | null>(0);

  useGSAP(
    () => {
      const el = root.current;
      if (!el || prefersReducedMotion()) return;
      gsap.from(".mo__intro > *", {
        y: 36,
        autoAlpha: 0,
        stagger: 0.08,
        duration: 1,
        ease: "apple",
        scrollTrigger: { trigger: el, start: "top 72%" },
      });
      gsap.from(".mo__row", {
        y: 30,
        autoAlpha: 0,
        stagger: 0.07,
        duration: 0.9,
        ease: "apple",
        scrollTrigger: { trigger: ".mo__rows", start: "top 80%" },
      });
      gsap.from(".mo__chart path.mo__c", {
        drawSVG: "0%",
        duration: 2,
        stagger: 0.3,
        ease: "power2.inOut",
        scrollTrigger: { trigger: ".mo__chart", start: "top 80%" },
      });
    },
    { scope: root },
  );

  return (
    <section className="mo on-dark" id="moderno" ref={root} aria-labelledby="mo-title">
      <div className="container mo__grid">
        <div className="mo__intro">
          <p className="eyebrow eyebrow--light">Capítulo 07 · Comportamento moderno</p>
          <h2 className="section-title" id="mo-title">
            Ambientes que <em>aprendem</em> com você
          </h2>
          <p className="lead">
            Recompensa, aprendizagem e repetição formam hábitos — os bons e os que atrapalham. Muitos produtos digitais são
            desenhados a partir desses mesmos princípios.
          </p>

          <figure className="mo__chart">
            <svg viewBox="0 0 260 240" role="img" aria-label="Comparação conceitual entre recompensa fixa e variável">
              <path d="M40 20V210H250" className="mo__axis" />
              <path d={FIXED} className="mo__c mo__c--fixed" />
              <path d={VARIABLE} className="mo__c mo__c--var" />
              <text x="44" y="232" className="mo__t">
                tempo →
              </text>
              <text x="30" y="120" className="mo__t" transform="rotate(-90 30 120)" textAnchor="middle">
                respostas acumuladas
              </text>
            </svg>
            <figcaption>
              <span>
                <i className="mo__lg mo__lg--var" /> Recompensa variável: ritmo alto e constante
              </span>
              <span>
                <i className="mo__lg mo__lg--fixed" /> Recompensa fixa: pausas após cada prêmio
              </span>
              <small className="mono">Esquema conceitual · Ferster &amp; Skinner, 1957</small>
            </figcaption>
          </figure>
        </div>

        <div className="mo__right">
          <ol className="mo__rows">
            {ROWS.map((r, i) => {
              const isOpen = open === i;
              return (
                <li className={`mo__row${isOpen ? " is-open" : ""}`} key={r.t}>
                  <button onClick={() => setOpen(isOpen ? null : i)} aria-expanded={isOpen} aria-controls={`mo-p-${i}`}>
                    <span className="mo__n mono">{String(i + 1).padStart(2, "0")}</span>
                    <span className="mo__t2">{r.t}</span>
                    <span className="mo__plus" aria-hidden>
                      <PlusIcon width={18} height={18} />
                    </span>
                  </button>
                  <div className="mo__panel" id={`mo-p-${i}`} role="region" aria-hidden={!isOpen}>
                    <div>
                      <p>{r.d}</p>
                      <span className={`ev ev--${r.ev}`}>{EVIDENCE_LABEL[r.ev]}</span>
                      <p className="mo__act">
                        <b className="mono">O que observar</b> {r.act}
                      </p>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>

          <div className="mo__myths">
            {MYTHS.map((m) => (
              <div className="mo__myth" key={m.myth}>
                <p className="mo__myth-k mono">Mito</p>
                <p className="mo__myth-q">{m.myth}</p>
                <p className="mo__myth-k mono is-fact">O que a ciência diz</p>
                <p>{m.fact}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
