"use client";

import { useId, useRef, type KeyboardEvent } from "react";

import { regionById, type RegionId } from "@/data/brain";
import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/motion";

/* ────────────────────────────────────────────────────────────
   Corte sagital mediano do encéfalo — anterior à esquerda.
   Coordenadas locais (o grupo é deslocado por OFFSET no viewBox
   1000 × 720 para abrir espaço às legendas).
   Estriado, accumbens e substância negra não estão no plano
   mediano: aparecem projetados, como nos esquemas de livro-texto.
   ──────────────────────────────────────────────────────────── */
const OFFSET = { x: 150, y: 60 };

export const CEREBRUM =
  "M96 352C66 272 104 168 196 116C278 70 382 52 474 62C576 74 664 124 710 206C744 268 748 334 720 382C698 416 654 424 612 414C576 406 548 400 518 402C500 404 484 408 470 412C426 424 370 430 326 418C290 408 258 420 210 416C156 412 112 396 96 352Z";
const CORPUS_CALLOSUM =
  "M262 282C236 250 252 206 304 192C370 174 470 172 530 190C572 203 590 236 574 264C566 278 548 280 540 266C530 236 498 214 440 210C380 206 326 212 300 236C286 250 290 272 296 284C290 296 270 296 262 282Z";
const FORNIX = "M540 262C510 246 460 240 410 252C372 262 352 290 354 330";
const BRAINSTEM =
  "M418 336C428 362 438 388 446 414C432 440 428 482 446 512C456 540 462 572 466 612L506 612C506 572 510 540 520 516C534 492 538 466 530 444C522 420 520 392 522 370C520 350 506 336 490 332C466 326 440 326 418 336Z";
const CEREBELLUM =
  "M536 432C566 404 646 398 700 424C736 442 738 500 700 526C660 552 596 548 560 524C536 508 524 470 536 432Z";
const ARBOR =
  "M546 470C586 466 620 462 662 450M598 466C618 442 648 430 676 432M610 467C636 486 664 500 692 500M580 469C600 490 622 512 644 526M630 458C650 446 668 444 690 448";
const FOLIA = [
  "M548 438C590 416 650 414 694 434",
  "M560 428C600 410 650 410 688 426",
  "M708 450C720 470 720 494 704 512",
  "M690 520C650 540 600 538 566 518",
  "M554 506C540 490 538 464 546 446",
];
const SULCI = [
  // cíngulo + ramo marginal
  { d: "M248 300C226 230 262 160 344 142C420 126 520 130 590 160C622 174 640 196 646 222", w: 1.6 },
  { d: "M600 166C604 140 600 116 590 98", w: 1.3 },
  // parieto-occipital e calcarino
  { d: "M646 160C664 220 664 286 640 344", w: 1.6 },
  { d: "M640 344C668 352 700 352 732 336", w: 1.5 },
  // secundários
  { d: "M380 136C384 112 392 92 400 72", w: 1 },
  { d: "M300 158C290 130 282 112 270 96", w: 1 },
  { d: "M170 230C140 220 120 236 108 260", w: 1 },
  { d: "M200 330C172 330 140 340 118 360", w: 1 },
  { d: "M190 160C212 186 236 200 262 210", w: 1 },
  { d: "M150 300C180 296 214 300 240 312", w: 1 },
  { d: "M680 262C700 272 716 288 724 302", w: 1 },
  { d: "M560 140C570 170 590 196 620 210", w: 1 },
  { d: "M470 92C486 104 500 118 506 136", w: 0.9 },
  { d: "M226 132C236 150 250 162 270 170", w: 0.9 },
  { d: "M682 196C698 214 706 236 708 258", w: 0.9 },
  { d: "M676 380C690 372 706 364 718 352", w: 0.9 },
];
const THALAMUS = { cx: 450, cy: 300, rx: 62, ry: 34 };

const REGION_SHAPES: Record<RegionId, string> = {
  pfc: "M98 352C68 272 106 168 196 118C222 103 246 92 268 86C262 140 252 196 246 244C240 290 236 340 232 414C210 416 172 414 150 406C122 396 104 378 98 352Z",
  str: "M292 270C290 244 314 230 340 232C380 234 420 240 468 248C424 254 392 262 372 280C360 296 346 306 326 306C304 304 294 290 292 270Z",
  nac: "M276 330C276 316 290 308 304 310C320 312 326 324 324 336C322 348 308 354 294 352C282 350 276 342 276 330Z",
  vta: "M428 382C428 372 438 366 448 368C458 370 462 380 458 390C454 398 444 400 436 396C430 392 428 388 428 382Z",
  sn: "M456 366C462 356 478 352 490 358C498 362 496 372 486 378C476 384 462 384 456 378C452 374 452 370 456 366Z",
};

/* vias dopaminérgicas (locais) */
export const PATHS = {
  mesolimbic: "M440 384C404 394 350 374 306 336",
  mesocortical: "M436 378C394 366 340 330 300 290C272 262 248 240 214 222",
  mesocorticalB: "M262 262C232 286 202 322 172 362",
  mesocorticalC: "M246 244C218 254 186 272 156 300",
  mesocorticalD: "M236 232C214 202 198 172 188 146",
  nigrostriatal: "M472 364C454 334 422 300 384 282C364 272 348 268 332 268",
};

const PULSE_ROUTES: { path: keyof typeof PATHS; delay: number; dur: number }[] = [
  { path: "mesolimbic", delay: 0, dur: 1.6 },
  { path: "mesocortical", delay: 0.5, dur: 2.4 },
  { path: "nigrostriatal", delay: 1.1, dur: 1.8 },
  { path: "mesolimbic", delay: 1.9, dur: 1.6 },
  { path: "mesocortical", delay: 2.8, dur: 2.4 },
  { path: "nigrostriatal", delay: 3.3, dur: 1.8 },
];

/* legendas em coordenadas do viewBox (ponto, cotovelo, fim) */
const LABELS: Record<RegionId, { p: [number, number]; e: [number, number]; t: [number, number]; anchor: "start" | "end" }> = {
  pfc: { p: [305, 300], e: [214, 232], t: [24, 232], anchor: "start" },
  str: { p: [480, 330], e: [500, 40], t: [700, 40], anchor: "start" },
  nac: { p: [446, 390], e: [236, 472], t: [24, 472], anchor: "start" },
  vta: { p: [590, 444], e: [420, 640], t: [190, 640], anchor: "start" },
  sn: { p: [620, 432], e: [712, 692], t: [976, 692], anchor: "end" },
};

const ORDER: RegionId[] = ["pfc", "str", "nac", "vta", "sn"];

interface Props {
  className?: string;
  /** destaca estas regiões e esmaece as demais */
  focus?: RegionId[];
  active?: RegionId | null;
  onSelect?: (id: RegionId) => void;
  labels?: boolean;
  pathways?: boolean;
  /** pulsos percorrendo as vias em loop */
  animated?: boolean;
  title?: string;
}

export function BrainSagittal({
  className,
  focus,
  active = null,
  onSelect,
  labels = true,
  pathways = true,
  animated = true,
  title = "Corte sagital do encéfalo com o sistema dopaminérgico",
}: Props) {
  const raw = useId();
  const uid = raw.replace(/[^a-zA-Z0-9]/g, "");
  const svgRef = useRef<SVGSVGElement>(null);
  const interactive = !!onSelect;

  useGSAP(
    () => {
      const svg = svgRef.current;
      if (!svg || !animated || !pathways || prefersReducedMotion()) return;
      const pulses = svg.querySelectorAll<SVGCircleElement>(".bs-pulse");
      const tweens: gsap.core.Tween[] = [];
      pulses.forEach((dot, i) => {
        const route = PULSE_ROUTES[i % PULSE_ROUTES.length];
        const path = svg.querySelector<SVGPathElement>(`[data-route="${route.path}"]`);
        if (!path) return;
        gsap.set(dot, { autoAlpha: 0 });
        const tl = gsap.timeline({ repeat: -1, delay: route.delay, repeatDelay: 1.2 });
        tl.to(dot, {
          duration: route.dur,
          ease: "power1.inOut",
          motionPath: { path, align: path, alignOrigin: [0.5, 0.5] },
        })
          .to(dot, { autoAlpha: 1, duration: 0.25, ease: "none" }, 0)
          .to(dot, { autoAlpha: 0, duration: 0.3, ease: "none" }, route.dur - 0.3);
        tweens.push(tl as unknown as gsap.core.Tween);
      });
      /* as regiões-alvo "respiram" de leve */
      gsap.to(svg.querySelectorAll(".bs-region__glow"), {
        opacity: 0.85,
        scale: 1.08,
        transformOrigin: "50% 50%",
        duration: 2.4,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
        stagger: { each: 0.5, from: "random" },
      });
    },
    { scope: svgRef, dependencies: [animated, pathways] },
  );

  const dim = (id: RegionId) => (focus && !focus.includes(id) ? " is-dim" : "");

  const keySelect = (id: RegionId) => (e: KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onSelect?.(id);
    }
  };

  return (
    <svg
      ref={svgRef}
      className={`brain-s${className ? ` ${className}` : ""}${interactive ? " is-interactive" : ""}`}
      viewBox="0 0 1000 720"
      role="img"
      aria-label={title}
    >
      <defs>
        <radialGradient id={`${uid}-fill`} cx="42%" cy="38%" r="70%">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.65" stopColor="#fbf5e8" />
          <stop offset="1" stopColor="#efe3c8" />
        </radialGradient>
        <radialGradient id={`${uid}-reg`} cx="40%" cy="35%" r="75%">
          <stop offset="0" stopColor="#f2b544" />
          <stop offset="1" stopColor="#9c6500" />
        </radialGradient>
        <radialGradient id={`${uid}-glow`}>
          <stop offset="0" stopColor="#f5a623" stopOpacity="0.7" />
          <stop offset="1" stopColor="#f5a623" stopOpacity="0" />
        </radialGradient>
        <pattern id={`${uid}-hatch`} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(38)">
          <line x1="0" y1="0" x2="0" y2="7" stroke="#11141b" strokeWidth="0.6" opacity="0.13" />
        </pattern>
        <clipPath id={`${uid}-clip`}>
          <path d={CEREBRUM} />
        </clipPath>
        <filter id={`${uid}-soft`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="14" />
        </filter>
      </defs>

      <g transform={`translate(${OFFSET.x} ${OFFSET.y})`}>
        {/* sombra macia sob a peça */}
        <ellipse cx="420" cy="600" rx="300" ry="22" fill="#11141b" opacity="0.07" filter={`url(#${uid}-soft)`} />

        {/* cerebelo + tronco */}
        <g className="bs-hind">
          <path d={CEREBELLUM} className="bs-cerebellum" fill={`url(#${uid}-fill)`} />
          {FOLIA.map((d, i) => (
            <path key={i} d={d} className="bs-folia" />
          ))}
          <path d={ARBOR} className="bs-arbor" />
          <path d={BRAINSTEM} className="bs-stem" fill={`url(#${uid}-fill)`} />
          <path d="M452 424C470 430 492 430 516 424M448 506C470 512 494 512 520 506" className="bs-folia" />
          <path d="M520 440L540 462L522 486" className="bs-ventricle" />
        </g>

        {/* hemisfério */}
        <path d={CEREBRUM} className="bs-cerebrum" fill={`url(#${uid}-fill)`} />
        <g clipPath={`url(#${uid}-clip)`}>
          <rect x="60" y="40" width="720" height="420" fill={`url(#${uid}-hatch)`} />
          {/* faixa cortical: traço largo recortado por dentro */}
          <path d={CEREBRUM} className="bs-cortex" />
        </g>
        {SULCI.map((s, i) => (
          <path key={i} d={s.d} className="bs-sulcus" strokeWidth={s.w} />
        ))}
        <path d={CORPUS_CALLOSUM} className="bs-cc" />
        <path d={FORNIX} className="bs-fornix" />
        <ellipse {...THALAMUS} className="bs-thal" />
        <path d={CEREBRUM} className="bs-outline" />

        {/* vias */}
        {pathways && (
          <g className="bs-paths">
            {Object.entries(PATHS).map(([k, d]) => (
              <path key={k} d={d} data-route={k} className={`bs-path bs-path--${k.replace(/[BCD]$/, "")}`} />
            ))}
            {PULSE_ROUTES.map((_, i) => (
              <circle key={i} r="4.2" className="bs-pulse" cx="0" cy="0" />
            ))}
          </g>
        )}

        {/* regiões */}
        {ORDER.map((id) => {
          const r = regionById(id);
          const isActive = active === id;
          const props = interactive
            ? {
                role: "button" as const,
                tabIndex: 0,
                "aria-label": `${r.name}: ver explicação`,
                "aria-pressed": isActive,
                onClick: () => onSelect?.(id),
                onKeyDown: keySelect(id),
              }
            : {};
          return (
            <g key={id} className={`bs-region bs-region--${id}${isActive ? " is-active" : ""}${dim(id)}`} data-region={id} {...props}>
              {id !== "pfc" && id !== "str" && (
                <circle
                  className="bs-region__glow"
                  cx={LABELS[id].p[0] - OFFSET.x}
                  cy={LABELS[id].p[1] - OFFSET.y}
                  r={id === "nac" ? 34 : 26}
                  fill={`url(#${uid}-glow)`}
                />
              )}
              <path d={REGION_SHAPES[id]} className="bs-region__shape" fill={`url(#${uid}-reg)`} />
            </g>
          );
        })}
      </g>

      {/* legendas */}
      {labels && (
        <g className="bs-labels">
          {ORDER.map((id, i) => {
            const L = LABELS[id];
            const r = regionById(id);
            return (
              <g
                key={id}
                className={`bs-label${active === id ? " is-active" : ""}${dim(id)}`}
                onClick={interactive ? () => onSelect?.(id) : undefined}
                aria-hidden
              >
                <path className="bs-label__line" d={`M${L.p[0]} ${L.p[1]}L${L.e[0]} ${L.e[1]}L${L.t[0]} ${L.t[1]}`} />
                <circle className="bs-label__dot" cx={L.p[0]} cy={L.p[1]} r="3.4" />
                <text
                  className="bs-label__text"
                  x={L.anchor === "start" ? Math.min(L.e[0], L.t[0]) + 2 : Math.max(L.e[0], L.t[0]) - 2}
                  y={L.t[1] - 10}
                  textAnchor={L.anchor}
                >
                  <tspan className="bs-label__n">{String(i + 1).padStart(2, "0")} </tspan>
                  {r.name}
                </text>
              </g>
            );
          })}
        </g>
      )}
    </svg>
  );
}
