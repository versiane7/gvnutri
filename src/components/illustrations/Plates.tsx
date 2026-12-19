/**
 * Pranchas do atlas (II–VI). Desenhos vetoriais feitos à mão, com
 * geometria esquemática mas relações anatômicas coerentes.
 */
import { CEREBRUM } from "@/components/illustrations/BrainSagittal";

/* ── utilidades ─────────────────────────────────────────────── */
function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}
type P = [number, number];
function bez(p0: P, p1: P, p2: P, p3: P, t: number): P {
  const u = 1 - t;
  return [
    u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
    u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1],
  ];
}

/* ══════════════════════════════════════════════════════════════
   II · Rede neural
   ══════════════════════════════════════════════════════════════ */
const NEURONS: { x: number; y: number; r: number; da?: boolean }[] = [
  { x: 190, y: 190, r: 26, da: true },
  { x: 560, y: 130, r: 22 },
  { x: 850, y: 270, r: 24 },
  { x: 330, y: 470, r: 22 },
  { x: 720, y: 500, r: 23 },
];
const AXONS: { from: number; to: P; c1: P; c2: P; da?: boolean }[] = [
  { from: 0, to: [520, 168], c1: [300, 120], c2: [420, 230], da: true },
  { from: 0, to: [300, 430], c1: [150, 330], c2: [240, 330], da: true },
  { from: 1, to: [806, 262], c1: [660, 120], c2: [720, 300] },
  { from: 3, to: [682, 488], c1: [450, 560], c2: [560, 420] },
  { from: 4, to: [836, 314], c1: [820, 520], c2: [900, 400] },
];

function dendrites(n: (typeof NEURONS)[number], seed: number) {
  const r = rng(seed);
  const segs: string[] = [];
  const grow = (x: number, y: number, a: number, len: number, depth: number, w: number) => {
    const bend = (r() - 0.5) * 0.6;
    const x2 = x + Math.cos(a) * len;
    const y2 = y + Math.sin(a) * len;
    const cx = x + Math.cos(a + bend) * len * 0.5;
    const cy = y + Math.sin(a + bend) * len * 0.5;
    segs.push(`${w.toFixed(2)}|M${x.toFixed(1)} ${y.toFixed(1)}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`);
    if (depth > 0) {
      const k = 2;
      for (let i = 0; i < k; i++) grow(x2, y2, a + (i ? 1 : -1) * (0.35 + r() * 0.4), len * (0.6 + r() * 0.15), depth - 1, w * 0.62);
    }
  };
  const count = 5;
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + r() * 0.6;
    grow(n.x + Math.cos(a) * n.r * 0.8, n.y + Math.sin(a) * n.r * 0.8, a, 48 + r() * 26, 2, 3.2);
  }
  return segs.map((s) => {
    const [w, d] = s.split("|");
    return { w: Number(w), d };
  });
}

function somaPath(x: number, y: number, r: number, seed: number) {
  const g = rng(seed);
  const pts = Array.from({ length: 7 }, (_, i) => {
    const a = (i / 7) * Math.PI * 2;
    const rr = r * (0.85 + g() * 0.3);
    return [x + Math.cos(a) * rr, y + Math.sin(a) * rr] as P;
  });
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[(i + 1) % pts.length];
    const c = pts[i];
    const mx = (c[0] + p[0]) / 2;
    const my = (c[1] + p[1]) / 2;
    d += `Q${c[0].toFixed(1)} ${c[1].toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)}`;
  }
  return d + "Z";
}

export function NeuralNetwork({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 1000 620" role="img" aria-label="Neurônios conectados com dendritos, axônios e sinapses">
      <defs>
        <radialGradient id="nn-soma" cx="35%" cy="30%" r="75%">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#eadcbc" />
        </radialGradient>
        <radialGradient id="nn-soma-da" cx="35%" cy="30%" r="75%">
          <stop offset="0" stopColor="#f2b544" />
          <stop offset="1" stopColor="#9c6500" />
        </radialGradient>
      </defs>

      {NEURONS.map((n, i) =>
        dendrites(n, 11 + i * 7).map((s, k) => (
          <path key={`${i}-${k}`} d={s.d} className={`nn-dend${n.da ? " is-da" : ""}`} strokeWidth={s.w} />
        )),
      )}

      {AXONS.map((a, i) => {
        const n = NEURONS[a.from];
        const p0: P = [n.x, n.y];
        const d = `M${p0[0]} ${p0[1]}C${a.c1[0]} ${a.c1[1]} ${a.c2[0]} ${a.c2[1]} ${a.to[0]} ${a.to[1]}`;
        const beads = a.da ? [0.3, 0.42, 0.54, 0.66, 0.78] : [];
        return (
          <g key={i} className={`nn-axon-g${a.da ? " is-da" : ""}`}>
            <path d={d} className="nn-axon" data-axon={i} />
            {beads.map((t) => {
              const [x, y] = bez(p0, a.c1, a.c2, a.to, t);
              return <ellipse key={t} cx={x} cy={y} rx="5.5" ry="4.5" className="nn-bead" />;
            })}
            {/* botão terminal + fenda */}
            <circle cx={a.to[0]} cy={a.to[1]} r="8" className="nn-bouton" />
            <circle cx={a.to[0]} cy={a.to[1]} r="14" className="nn-syn" />
            <circle r="5" className="nn-spike" data-spike={i} />
          </g>
        );
      })}

      {NEURONS.map((n, i) => (
        <g key={i}>
          <path d={somaPath(n.x, n.y, n.r, 3 + i)} fill={`url(#${n.da ? "nn-soma-da" : "nn-soma"})`} className="nn-soma" />
          <circle cx={n.x - n.r * 0.15} cy={n.y - n.r * 0.1} r={n.r * 0.34} className={`nn-nucleus${n.da ? " is-da" : ""}`} />
        </g>
      ))}

      {/* rótulos */}
      <g className="ill-labels">
        <path d="M190 190L80 70H24" className="ill-lead" />
        <text x="24" y="60" className="ill-text">
          Corpo celular dopaminérgico
        </text>
        <path d="M340 200L380 40H600" className="ill-lead" />
        <text x="384" y="30" className="ill-text">
          Axônio com varicosidades — pontos de liberação
        </text>
        <path d="M640 520L560 600H360" className="ill-lead" />
        <text x="360" y="592" className="ill-text">
          Dendritos
        </text>
        <path d="M806 262L900 150H976" className="ill-lead" />
        <text x="976" y="140" textAnchor="end" className="ill-text">
          Sinapse
        </text>
      </g>
    </svg>
  );
}

/* ══════════════════════════════════════════════════════════════
   III · Circuito de recompensa (esquema funcional)
   ══════════════════════════════════════════════════════════════ */
const RC_NODES = {
  vta: { x: 500, y: 520, label: "Área tegmental ventral", short: "ATV" },
  nac: { x: 500, y: 330, label: "Núcleo accumbens", short: "NAc" },
  pfc: { x: 250, y: 120, label: "Córtex pré-frontal", short: "CPF" },
  amy: { x: 160, y: 400, label: "Amígdala", short: "AMY" },
  hip: { x: 840, y: 400, label: "Hipocampo", short: "HIP" },
  vp: { x: 760, y: 220, label: "Pálido ventral", short: "PV" },
  thal: { x: 640, y: 90, label: "Tálamo mediodorsal", short: "TMD" },
} as const;
type RcKey = keyof typeof RC_NODES;
export const RC_EDGES: { a: RcKey; b: RcKey; kind: "da" | "glu" | "gaba"; bend: number }[] = [
  { a: "vta", b: "nac", kind: "da", bend: -60 },
  { a: "vta", b: "pfc", kind: "da", bend: -120 },
  { a: "vta", b: "amy", kind: "da", bend: 40 },
  { a: "vta", b: "hip", kind: "da", bend: -40 },
  { a: "pfc", b: "nac", kind: "glu", bend: 40 },
  { a: "amy", b: "nac", kind: "glu", bend: -30 },
  { a: "hip", b: "nac", kind: "glu", bend: 30 },
  { a: "nac", b: "vp", kind: "gaba", bend: -30 },
  { a: "vp", b: "thal", kind: "gaba", bend: 30 },
  { a: "thal", b: "pfc", kind: "glu", bend: 40 },
  { a: "nac", b: "vta", kind: "gaba", bend: -60 },
];

function edgePath(a: { x: number; y: number }, b: { x: number; y: number }, bend: number) {
  const mx = (a.x + b.x) / 2;
  const my = (a.y + b.y) / 2;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  // recua as pontas para não entrar nos nós
  const ra = 46 / len;
  const sx = a.x + dx * ra;
  const sy = a.y + dy * ra;
  const ex = b.x - dx * ra;
  const ey = b.y - dy * ra;
  return `M${sx.toFixed(1)} ${sy.toFixed(1)}Q${(mx + nx * bend).toFixed(1)} ${(my + ny * bend).toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`;
}

export function RewardCircuit({ className, active, onSelect }: { className?: string; active?: string | null; onSelect?: (k: RcKey) => void }) {
  const on = (k: RcKey) => !active || active === k;
  return (
    <svg className={className} viewBox="0 0 1000 620" role="img" aria-label="Esquema do circuito de recompensa">
      <defs>
        {(["da", "glu", "gaba"] as const).map((k) => (
          <marker key={k} id={`rc-arrow-${k}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d={k === "gaba" ? "M2 1v8" : "M0 1L9 5L0 9Z"} className={`rc-mark rc-mark--${k}`} />
          </marker>
        ))}
      </defs>
      {RC_EDGES.map((e, i) => {
        const lit = !active || active === e.a || active === e.b;
        return (
          <g key={i} className={`rc-edge rc-edge--${e.kind}${lit ? "" : " is-dim"}`}>
            <path d={edgePath(RC_NODES[e.a], RC_NODES[e.b], e.bend)} markerEnd={`url(#rc-arrow-${e.kind})`} className="rc-edge__base" />
            <path d={edgePath(RC_NODES[e.a], RC_NODES[e.b], e.bend)} className="rc-edge__flow" />
          </g>
        );
      })}
      {(Object.keys(RC_NODES) as RcKey[]).map((k) => {
        const n = RC_NODES[k];
        const isDa = k === "vta";
        return (
          <g
            key={k}
            className={`rc-node${isDa ? " is-da" : ""}${active === k ? " is-on" : ""}${on(k) ? "" : " is-dim"}`}
            transform={`translate(${n.x} ${n.y})`}
            role={onSelect ? "button" : undefined}
            tabIndex={onSelect ? 0 : undefined}
            aria-label={n.label}
            onClick={() => onSelect?.(k)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onSelect?.(k);
              }
            }}
          >
            <circle r="42" className="rc-node__c" />
            <text y="5" textAnchor="middle" className="rc-node__s">
              {n.short}
            </text>
            <text y="66" textAnchor="middle" className="ill-text ill-text--sm rc-node__l">
              {n.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
export const RC_INFO: Record<RcKey, string> = {
  vta: "Fonte da dopamina do circuito. Envia sinais de erro de previsão e de saliência para o accumbens, o córtex pré-frontal, a amígdala e o hipocampo.",
  nac: "Ponto de integração: recebe dopamina e informações sobre contexto (hipocampo), emoção (amígdala) e planos (córtex). Seus neurônios GABAérgicos influenciam o pálido ventral e a própria ATV.",
  pfc: "Avalia opções e mantém objetivos. Envia glutamato ao accumbens, ajudando a direcionar a motivação para metas de mais longo prazo.",
  amy: "Atribui valor emocional a pistas — por exemplo, associa um som ou um lugar a algo bom ou ameaçador.",
  hip: "Fornece o contexto: onde e quando algo aconteceu. Ajuda a ligar recompensas a lugares e situações.",
  vp: "Principal saída do accumbens. Participa da tradução da motivação em ação e das reações hedônicas.",
  thal: "Fecha a alça de volta ao córtex pré-frontal, integrando o circuito córtico-estriado-tálamo-cortical.",
};

/* ══════════════════════════════════════════════════════════════
   IV · Vista lateral — córtex pré-frontal
   ══════════════════════════════════════════════════════════════ */
const LATERAL =
  "M118 330C98 238 150 150 252 104C352 60 482 48 592 68C704 88 806 150 852 240C890 312 884 384 842 414C812 436 772 440 738 432C700 462 640 478 584 472C536 494 478 500 428 488C392 480 364 462 352 440C326 424 300 414 266 412C218 410 168 398 140 372C128 360 120 346 118 330Z";
export const PFC_AREAS = [
  {
    id: "dl",
    name: "Pré-frontal dorsolateral",
    fn: "Memória de trabalho, planejamento e flexibilidade.",
    d: "M222 178C282 150 350 132 418 122L408 238C340 244 270 260 200 292C186 252 196 210 222 178Z",
    lp: [310, 200] as P,
  },
  {
    id: "vl",
    name: "Pré-frontal ventrolateral",
    fn: "Seleção de respostas e inibição de ações.",
    d: "M200 292C270 260 340 244 408 238L394 332C362 362 334 384 304 402C262 402 220 394 190 372C176 344 184 316 200 292Z",
    lp: [300, 320] as P,
  },
  {
    id: "fp",
    name: "Polo frontal",
    fn: "Metas de longo prazo e alternância entre tarefas.",
    d: "M118 330C104 262 130 196 184 150C210 196 196 246 200 292C184 316 176 344 190 372C150 370 124 352 118 330Z",
    lp: [160, 270] as P,
  },
  {
    id: "of",
    name: "Orbitofrontal",
    fn: "Valor esperado de recompensas e decisões.",
    d: "M140 372C168 398 218 410 266 412C300 414 326 424 352 440L340 456C300 440 250 434 204 428C172 420 150 402 140 372Z",
    lp: [250, 424] as P,
  },
];

export function BrainLateral({ className, active, onSelect }: { className?: string; active?: string | null; onSelect?: (id: string) => void }) {
  return (
    <svg className={className} viewBox="0 0 1000 620" role="img" aria-label="Vista lateral do encéfalo com subdivisões do córtex pré-frontal">
      <defs>
        <radialGradient id="bl-fill" cx="45%" cy="35%" r="75%">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#efe3c8" />
        </radialGradient>
        <pattern id="bl-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-40)">
          <line x1="0" y1="0" x2="0" y2="6" stroke="#11141b" strokeWidth="0.7" opacity="0.2" />
        </pattern>
        <clipPath id="bl-clip">
          <path d={LATERAL} />
        </clipPath>
      </defs>
      {/* cerebelo e tronco */}
      <path d="M560 470C572 504 576 544 582 600L622 600C624 552 632 512 652 476Z" fill="url(#bl-fill)" className="ill-line" />
      <path d="M700 430C740 420 820 420 860 446C890 470 880 520 840 536C790 556 720 548 690 520C672 500 676 446 700 430Z" fill="url(#bl-fill)" className="ill-line" />
      {["M704 456C760 446 820 448 860 466", "M694 480C760 470 830 474 874 492", "M690 504C760 498 830 502 866 516", "M706 526C760 528 810 528 846 524"].map((d) => (
        <path key={d} d={d} className="ill-thin" />
      ))}
      <path d={LATERAL} fill="url(#bl-fill)" />
      {/* córtex motor e pré-motor — fora do pré-frontal */}
      <g clipPath="url(#bl-clip)">
        <path d="M418 40L540 40L480 360L380 360Z" fill="url(#bl-hatch)" />
      </g>
      {PFC_AREAS.map((a) => (
        <path
          key={a.id}
          d={a.d}
          className={`bl-area${active === a.id ? " is-on" : ""}${active && active !== a.id ? " is-dim" : ""}`}
          role={onSelect ? "button" : undefined}
          tabIndex={onSelect ? 0 : undefined}
          aria-label={a.name}
          onClick={() => onSelect?.(a.id)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              onSelect?.(a.id);
            }
          }}
        />
      ))}
      {[
        "M300 400C360 380 420 360 480 350C540 340 600 330 650 300",
        "M520 66C500 120 520 170 490 220C470 260 480 300 460 340",
        "M440 70C424 120 440 170 414 220C396 260 404 300 388 330",
        "M410 120C350 130 280 150 220 180",
        "M404 238C340 245 270 260 200 292",
        "M580 80C562 130 580 180 552 230C536 266 540 296 524 326",
        "M560 200C640 210 720 230 790 270",
        "M420 440C500 420 580 410 680 400C720 396 760 380 790 370",
        "M440 474C520 462 600 452 680 440",
        "M640 120C680 150 700 180 712 220",
        "M760 180C790 220 800 260 806 300",
        "M720 330C760 340 800 350 840 360",
      ].map((d, i) => (
        <path key={i} d={d} className="bs-sulcus" strokeWidth={i < 2 ? 1.8 : 1.1} />
      ))}
      <path d={LATERAL} className="bs-outline" />
      <text x="470" y="30" textAnchor="middle" className="ill-text ill-text--sm">
        CÓRTEX MOTOR / PRÉ-MOTOR
      </text>
      <path d="M470 38V80" className="ill-lead" />
      <text x="700" y="300" className="ill-text ill-text--sm">
        LOBO PARIETAL
      </text>
      <text x="560" y="452" className="ill-text ill-text--sm">
        LOBO TEMPORAL
      </text>
      {PFC_AREAS.map((a, i) => {
        const ty = [120, 196, 272, 520][i];
        return (
          <g key={a.id} className={`bl-label${active === a.id ? " is-on" : ""}`}>
            <circle cx={a.lp[0]} cy={a.lp[1]} r="3.5" className="bs-label__dot" />
            <path d={`M${a.lp[0]} ${a.lp[1]}L${i === 3 ? 160 : 60} ${ty}H${i === 3 ? 20 : 20}`} className="ill-lead" />
            <text x="20" y={ty - 8} className="ill-text">
              {String(i + 1).padStart(2, "0")} {a.name}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/* ══════════════════════════════════════════════════════════════
   V · Corte coronal — núcleo accumbens
   ══════════════════════════════════════════════════════════════ */
const COR_HALF =
  "M500 78C560 58 640 64 702 96C762 126 822 172 852 232C880 286 884 352 862 402C846 438 812 462 770 470C736 476 712 468 690 450C660 470 620 486 590 486C560 486 530 472 512 456L500 446";
const COR_SULCI = [
  "M640 72C636 108 628 140 610 160",
  "M764 140C740 166 716 186 690 198",
  "M846 252C812 256 786 264 760 274",
  "M866 362C834 354 806 354 780 362",
  "M790 462C780 438 764 420 740 410",
  "M560 66C566 100 562 130 548 150",
  "M700 98C690 130 676 150 650 166",
];
export function CoronalSection({ className }: { className?: string }) {
  const half = (mirror: boolean) => (
    <g transform={mirror ? "translate(1000 0) scale(-1 1)" : undefined}>
      <path d={`${COR_HALF}L500 78Z`} className="cor-hemi" />
      {COR_SULCI.map((d) => (
        <path key={d} d={d} className="bs-sulcus" strokeWidth="1.3" />
      ))}
      {/* substância branca */}
      <path d="M520 170C600 150 700 180 770 250C810 300 812 360 780 400C740 430 690 420 660 400L620 330L540 300Z" className="cor-white" />
      {/* ventrículo */}
      <path d="M508 310C528 310 546 320 554 336C558 352 550 372 538 380C526 384 514 380 508 372Z" className="cor-vent" />
      {/* caudado */}
      <path d="M554 334C578 318 610 324 620 350C630 380 612 410 586 420C566 424 548 410 540 392C552 380 560 360 554 334Z" className="cor-gray" />
      {/* cápsula interna (feixes) */}
      {[0, 1, 2, 3, 4].map((i) => (
        <path key={i} d={`M${622 + i * 6} ${326 + i * 2}C${640 + i * 6} 366 ${648 + i * 5} 400 ${640 + i * 4} ${440 - i * 2}`} className="cor-fiber" />
      ))}
      {/* putâmen */}
      <path d="M664 350C694 340 722 362 728 402C734 442 714 472 684 476C662 478 648 458 646 432C644 402 648 370 664 350Z" className="cor-gray" />
      {/* claustro e ínsula */}
      <path d="M752 380C760 410 758 440 748 462" className="ill-line" />
      {/* accumbens — núcleo (core) e concha (shell) */}
      <path d="M546 418C570 410 612 418 632 440C644 458 630 478 604 482C578 484 552 474 542 458C534 442 536 426 546 418Z" className="cor-nac-shell" />
      <path d="M570 430C588 426 612 434 618 448C622 462 608 470 592 470C576 470 562 462 560 450C558 440 562 432 570 430Z" className="cor-nac-core" />
      {/* tubérculo olfatório */}
      <path d="M540 470C560 492 600 498 640 488" className="ill-thin" />
    </g>
  );
  return (
    <svg className={className} viewBox="0 0 1000 620" role="img" aria-label="Corte coronal mostrando o núcleo accumbens">
      {half(false)}
      {half(true)}
      {/* corpo caloso e septo */}
      <path d="M428 300C460 284 540 284 572 300L566 316C540 304 460 304 434 316Z" className="cor-cc" />
      <path d="M496 316V378M504 316V378" className="ill-thin" />
      <path d="M500 78V300" className="ill-line" />
      {/* rótulos (lado direito do leitor) */}
      <g className="ill-labels">
        <path d="M600 456L760 560H980" className="ill-lead ill-lead--green" />
        <text x="980" y="550" textAnchor="end" className="ill-text ill-text--strong">
          Núcleo accumbens
        </text>
        <text x="980" y="578" textAnchor="end" className="ill-text ill-text--sm">
          núcleo (core) · concha (shell)
        </text>
        <path d="M590 372L700 250H980" className="ill-lead" />
        <text x="980" y="240" textAnchor="end" className="ill-text">
          Núcleo caudado
        </text>
        <path d="M700 420L880 320H980" className="ill-lead" />
        <text x="980" y="310" textAnchor="end" className="ill-text">
          Putâmen
        </text>
        <path d="M636 390L820 410H980" className="ill-lead" />
        <text x="980" y="400" textAnchor="end" className="ill-text">
          Cápsula interna
        </text>
        <path d="M470 300L360 200H20" className="ill-lead" />
        <text x="20" y="190" className="ill-text">
          Corpo caloso
        </text>
        <path d="M474 350L340 420H20" className="ill-lead" />
        <text x="20" y="410" className="ill-text">
          Ventrículo lateral
        </text>
      </g>
    </svg>
  );
}

/* ══════════════════════════════════════════════════════════════
   VI · Corte axial do mesencéfalo — ATV e substância negra
   ══════════════════════════════════════════════════════════════ */
const MID_OUT =
  "M500 120C540 96 600 100 630 126C660 104 720 116 740 160C770 220 780 300 760 360C744 410 720 450 690 486C660 520 610 532 570 512C548 500 530 486 518 470L500 450L482 470C470 486 452 500 430 512C390 532 340 520 310 486C280 450 256 410 240 360C220 300 230 220 260 160C280 116 340 104 370 126C400 100 460 96 500 120Z";
const SN_L = "M262 360C306 372 360 396 404 428C416 438 424 450 428 462C416 464 400 456 386 448C346 424 302 404 256 388Z";
const PED_L = "M262 404C300 424 356 456 400 488C386 512 352 522 326 508C296 492 274 456 262 404Z";

export function MidbrainSection({ className, active, onSelect }: { className?: string; active?: string | null; onSelect?: (id: string) => void }) {
  const hot = (id: string, label: string) =>
    onSelect
      ? {
          role: "button" as const,
          tabIndex: 0,
          "aria-label": label,
          onClick: () => onSelect(id),
          onKeyDown: (e: React.KeyboardEvent) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              onSelect(id);
            }
          },
        }
      : {};
  const cls = (id: string) => `${active === id ? " is-on" : ""}${active && active !== id ? " is-dim" : ""}`;
  return (
    <svg className={className} viewBox="0 0 1000 620" role="img" aria-label="Corte do mesencéfalo com a área tegmental ventral e a substância negra">
      <defs>
        <radialGradient id="mid-fill" cx="50%" cy="40%" r="70%">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#efe3c8" />
        </radialGradient>
      </defs>
      <path d={MID_OUT} fill="url(#mid-fill)" className="ill-line" />
      {/* colículos */}
      <path d="M380 128C410 150 460 156 500 140C540 156 590 150 620 128" className="ill-thin" />
      {/* substância cinzenta periaquedutal + aqueduto */}
      <ellipse cx="500" cy="200" rx="62" ry="52" className="mid-pag" />
      <ellipse cx="500" cy="200" rx="10" ry="15" className="mid-aq" />
      {/* núcleos rubros */}
      <circle cx="438" cy="330" r="34" className="mid-red" />
      <circle cx="562" cy="330" r="34" className="mid-red" />
      {/* pedúnculos */}
      <path d={PED_L} className="mid-ped" />
      <path d={PED_L} className="mid-ped" transform="translate(1000 0) scale(-1 1)" />
      {/* substância negra */}
      <g className={`mid-sn${cls("sn")}`} {...hot("sn", "Substância negra")}>
        <path d={SN_L} />
        <path d={SN_L} transform="translate(1000 0) scale(-1 1)" />
      </g>
      {/* ATV */}
      <g className={`mid-vta${cls("vta")}`} {...hot("vta", "Área tegmental ventral")}>
        <path d="M446 414C468 402 532 402 554 414C560 436 534 456 500 458C466 456 440 436 446 414Z" />
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <circle key={i} cx={470 + (i % 4) * 20} cy={420 + Math.floor(i / 4) * 18} r="4" className="mid-cell" />
        ))}
      </g>
      {/* projeções saindo do plano (rostrais) */}
      {[
        [500, 430],
        [330, 400],
        [670, 400],
      ].map(([x, y], i) => (
        <g key={i} className="mid-out">
          <circle cx={x} cy={y} r="9" />
          <circle cx={x} cy={y} r="2.5" className="mid-out__dot" />
        </g>
      ))}

      {/* rótulos */}
      <g className="ill-labels">
        <path d="M500 452L560 580H980" className="ill-lead ill-lead--green" />
        <text x="980" y="570" textAnchor="end" className="ill-text ill-text--strong">
          Área tegmental ventral (A10)
        </text>
        <path d="M300 380L160 480H20" className="ill-lead ill-lead--green" />
        <text x="20" y="470" className="ill-text ill-text--strong">
          Substância negra, parte compacta (A9)
        </text>
        <path d="M438 300L300 250H20" className="ill-lead" />
        <text x="20" y="240" className="ill-text">
          Núcleo rubro
        </text>
        <path d="M680 480L820 500H980" className="ill-lead" />
        <text x="980" y="490" textAnchor="end" className="ill-text">
          Pedúnculo cerebral
        </text>
        <path d="M510 200L700 60H980" className="ill-lead" />
        <text x="980" y="50" textAnchor="end" className="ill-text">
          Aqueduto e substância cinzenta periaquedutal
        </text>
        <path d="M400 140L300 90H20" className="ill-lead" />
        <text x="20" y="80" className="ill-text">
          Colículo superior
        </text>
        <text x="980" y="140" textAnchor="end" className="ill-text ill-text--sm">
          ⊙ projeções ascendentes (saem do plano)
        </text>
        <text x="500" y="604" textAnchor="middle" className="ill-text ill-text--sm">
          VENTRAL ↓ · DORSAL ↑
        </text>
      </g>

      {/* miniatura: onde está o corte */}
      <g transform="translate(36 516) scale(0.13)" className="mid-mini">
        <path d={CEREBRUM} />
        <path d="M470 330L440 470" className="mid-mini__cut" />
      </g>
    </svg>
  );
}
