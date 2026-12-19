"use client";

import { useRef, useState } from "react";

import { ArrowUpRight, PlusIcon } from "@/components/ui/Icons";
import { EVIDENCE_LABEL } from "@/data/brain";
import { REF_GROUPS } from "@/data/references";
import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/motion";

const TOTAL = REF_GROUPS.reduce((n, g) => n + g.refs.length, 0);

export function References() {
  const root = useRef<HTMLElement>(null);
  const [expanded, setExpanded] = useState(false);

  useGSAP(
    () => {
      if (!root.current || prefersReducedMotion()) return;
      gsap.from(".rf__head > *, .rf__legend > *", {
        y: 30,
        autoAlpha: 0,
        stagger: 0.06,
        duration: 1,
        ease: "apple",
        scrollTrigger: { trigger: root.current, start: "top 75%" },
      });
    },
    { scope: root },
  );

  return (
    <section className="rf" id="referencias" ref={root} aria-labelledby="rf-title">
      <div className="container">
        <div className="rf__top">
          <div className="rf__head">
            <p className="eyebrow">Fontes</p>
            <h2 className="rf__title" id="rf-title">
              Referências científicas
            </h2>
            <p className="lead">
              {TOTAL} estudos e revisões revisados por pares que fundamentam este conteúdo. Todos os links levam ao DOI
              — o endereço permanente do artigo.
            </p>
          </div>
          <div className="rf__legend">
            <p className="mono rf__legend-k">Como ler os selos</p>
            <p>
              <span className="ev ev--est">{EVIDENCE_LABEL.est}</span> resultado replicado e amplamente aceito.
            </p>
            <p>
              <span className="ev ev--hip">{EVIDENCE_LABEL.hip}</span> há dados, mas a interpretação ainda é discutida.
            </p>
            <p>
              <span className="ev ev--sim">{EVIDENCE_LABEL.sim}</span> resumo didático que omite nuances.
            </p>
          </div>
        </div>

        <div className={`rf__groups${expanded ? " is-open" : ""}`}>
          {REF_GROUPS.map((g) => (
            <div className="rf__group" key={g.title}>
              <h3 className="mono">{g.title}</h3>
              <ol>
                {g.refs.map((r) => (
                  <li key={r.href}>
                    <a href={r.href} target="_blank" rel="noopener noreferrer">
                      <span>{r.text}</span>
                      <ArrowUpRight width={16} height={16} />
                    </a>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
        {!expanded && (
          <button className="btn btn--ghost rf__more" onClick={() => setExpanded(true)}>
            <PlusIcon width={16} height={16} /> Ver todas as {TOTAL} referências
          </button>
        )}
      </div>
    </section>
  );
}
