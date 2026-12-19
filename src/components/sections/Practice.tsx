"use client";

import { useRef } from "react";

import { EVIDENCE_LABEL, type Evidence } from "@/data/brain";
import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/motion";

const PRACTICES: { t: string; why: string; how: string[]; ev: Evidence; src?: string }[] = [
  {
    t: "Melhorar a qualidade do sono",
    why: "A privação de sono reduz a disponibilidade de receptores D2 no estriado e piora atenção, humor e controle de impulsos.",
    how: ["Horários regulares, inclusive no fim de semana", "Luz natural pela manhã", "Telas e cafeína longe da hora de dormir", "Adultos: 7 horas ou mais por noite"],
    ev: "est",
    src: "Volkow et al., 2012",
  },
  {
    t: "Reduzir distrações",
    why: "Cada interrupção cobra um custo para retomar a tarefa, e pistas à vista — como o celular na mesa — disputam a atenção mesmo sem tocar.",
    how: ["Celular em outro cômodo durante o trabalho de foco", "Notificações agrupadas em horários fixos", "Uma aba, uma tarefa"],
    ev: "sim",
  },
  {
    t: "Criar ambientes favoráveis à concentração",
    why: "Hábitos são disparados pelo contexto. Mudar o ambiente muda as pistas — e é mais eficaz do que depender só de força de vontade.",
    how: ["Um lugar associado apenas ao trabalho focado", "Materiais prontos antes de começar", "Luz e ruído ajustados para a tarefa"],
    ev: "est",
    src: "Graybiel, 2008",
  },
  {
    t: "Estabelecer objetivos claros",
    why: "Planos do tipo “quando X acontecer, farei Y” aumentam de forma consistente a chance de agir. Metas vagas não oferecem uma pista para começar.",
    how: ["Defina o próximo passo concreto", "Escreva quando e onde vai fazê-lo", "Divida em marcos visíveis"],
    ev: "est",
    src: "Gollwitzer, 1999",
  },
  {
    t: "Praticar atividade física",
    why: "Melhora humor, sono e funções executivas. Em modelos animais, a atividade voluntária altera a via mesolímbica.",
    how: ["150 a 300 minutos semanais de atividade moderada (OMS)", "Comece com 10 minutos", "Prefira algo de que você goste"],
    ev: "est",
    src: "OMS, 2020 · Greenwood et al., 2011",
  },
  {
    t: "Desenvolver consistência",
    why: "Hábitos se formam pela repetição no mesmo contexto — em média 66 dias, com enorme variação. Falhar um dia não compromete o processo.",
    how: ["Comece pequeno, quase fácil demais", "Mesmo horário e mesmo lugar", "Registre o progresso sem julgamento"],
    ev: "est",
    src: "Lally et al., 2010",
  },
  {
    t: "Reduzir comportamentos automáticos prejudiciais",
    why: "Comportamentos automáticos dependem de pistas e de atrito baixo. Aumentar o atrito e substituir a rotina costuma funcionar melhor do que tentar só resistir.",
    how: ["Identifique a pista que dispara o comportamento", "Aumente o atrito: sair do app, guardar o objeto", "Substitua por uma ação com recompensa parecida", "Peça ajuda profissional se houver prejuízo"],
    ev: "sim",
  },
];

export function Practice() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el || prefersReducedMotion()) return;
      gsap.from(".pr__head > *", {
        y: 36,
        autoAlpha: 0,
        stagger: 0.08,
        duration: 1,
        ease: "apple",
        scrollTrigger: { trigger: el, start: "top 72%" },
      });
      gsap.utils.toArray<HTMLElement>(".pr__row").forEach((row) => {
        gsap
          .timeline({ scrollTrigger: { trigger: row, start: "top 86%" } })
          .from(row, { "--line": 0, duration: 1.2, ease: "power2.inOut" })
          .from(row.querySelectorAll(".pr__cell"), { y: 24, autoAlpha: 0, duration: 0.9, stagger: 0.08, ease: "apple" }, 0.1);
      });
    },
    { scope: root },
  );

  return (
    <section className="pr" id="conhecimento" ref={root} aria-labelledby="pr-title">
      <div className="container">
        <div className="sec-head pr__head">
          <div className="sec-head__left">
            <p className="eyebrow">Capítulo 09 · Conhecimento na prática</p>
            <h2 className="section-title" id="pr-title">
              Sete práticas <em>com base em evidências</em>
            </h2>
          </div>
          <p className="lead">
            Nada de “resetar a dopamina”. Estas orientações agem sobre o que a pesquisa mostra que importa: sono, ambiente,
            pistas, metas e repetição.
          </p>
        </div>

        <div className="pr__table" role="table" aria-label="Práticas recomendadas">
          <div className="pr__th mono" role="row">
            <span role="columnheader">Nº</span>
            <span role="columnheader">Prática</span>
            <span role="columnheader">Por que funciona</span>
            <span role="columnheader">Como começar</span>
          </div>
          {PRACTICES.map((p, i) => (
            <div className="pr__row" role="row" key={p.t}>
              <span className="pr__cell pr__n mono" role="cell">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="pr__cell pr__t" role="cell">
                {p.t}
              </h3>
              <div className="pr__cell pr__why" role="cell">
                <p>{p.why}</p>
                <div className="pr__meta">
                  <span className={`ev ev--${p.ev}`}>{EVIDENCE_LABEL[p.ev]}</span>
                  {p.src && <span className="mono pr__src">{p.src}</span>}
                </div>
              </div>
              <ul className="pr__cell pr__how" role="cell">
                {p.how.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <p className="pr__disclaimer">
          Estas orientações são educativas e gerais. Insônia persistente, sintomas de humor, dificuldades de atenção ou
          comportamentos que causam prejuízo merecem avaliação individual com um profissional de saúde.
        </p>
      </div>
    </section>
  );
}
