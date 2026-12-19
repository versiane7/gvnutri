"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { Mark } from "@/components/brand/Logo";
import { lockScroll } from "@/components/effects/SmoothScroll";
import { CloseIcon, ExpandIcon, MinusIcon, PlusIcon, TargetIcon } from "@/components/ui/Icons";
import { EVIDENCE_LABEL } from "@/data/brain";
import { MAP_BRANCHES, MAP_CENTER, type MapBranch, type MapLeaf } from "@/data/mindmap";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { clamp, prefersReducedMotion } from "@/lib/motion";

/* ────────────────────────────────────────────────────────────
   Geometria do mapa (coordenadas do "mundo", centro em 0,0)
   ──────────────────────────────────────────────────────────── */
const BRANCH_X = 300;
const BRANCH_Y = 300;
const BRANCH_HALF = 92; // meia largura da cápsula do ramo
const LEAF_GAP = 150; // distância do ramo até as folhas
const LEAF_STEP = 45;
const MIN_K = 0.25;
const MAX_K = 2.4;
const WORLD = { x: -820, y: -460, w: 1640, h: 920 };

type Pt = { x: number; y: number };
type Sel = { kind: "center" } | { kind: "branch"; id: string } | { kind: "leaf"; id: string; branch: string } | null;

function baseLayout() {
  const pos: Record<string, Pt> = { [MAP_CENTER.id]: { x: 0, y: 0 } };
  const sides = { left: MAP_BRANCHES.filter((b) => b.side === "left"), right: MAP_BRANCHES.filter((b) => b.side === "right") };
  (["left", "right"] as const).forEach((side) => {
    const dir = side === "left" ? -1 : 1;
    sides[side].forEach((b, i) => {
      const row = i - 1; // -1, 0, 1
      const bx = dir * (BRANCH_X + (row === 0 ? 60 : 0));
      const by = row * BRANCH_Y;
      pos[b.id] = { x: bx, y: by };
      const n = b.children.length;
      b.children.forEach((c, j) => {
        pos[c.id] = { x: bx + dir * (BRANCH_HALF + LEAF_GAP), y: by + (j - (n - 1) / 2) * LEAF_STEP };
      });
    });
  });
  return pos;
}

const BASE = baseLayout();
const branchOf = (leafId: string) => MAP_BRANCHES.find((b) => b.children.some((c) => c.id === leafId))!;

function curve(a: Pt, b: Pt) {
  const dx = (b.x - a.x) * 0.55;
  return `M${a.x} ${a.y}C${a.x + dx} ${a.y} ${b.x - dx} ${b.y} ${b.x} ${b.y}`;
}

export function MindMap() {
  const root = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const zoomLabelRef = useRef<HTMLSpanElement>(null);
  const miniRectRef = useRef<SVGRectElement>(null);
  const view = useRef({ x: 0, y: 0, k: 1 });

  const [offsets, setOffsets] = useState<Record<string, Pt>>({});
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  const [sel, setSel] = useState<Sel>(null);
  const [engaged, setEngaged] = useState(false);
  const [coarse, setCoarse] = useState(false);
  const [full, setFull] = useState(false);
  const engagedRef = useRef(false);
  useEffect(() => {
    engagedRef.current = engaged;
  }, [engaged]);

  const pos = useCallback(
    (id: string): Pt => {
      const b = BASE[id];
      const o = offsets[id];
      return o ? { x: b.x + o.x, y: b.y + o.y } : b;
    },
    [offsets],
  );

  /* ── aplicar a vista direto no DOM (sem re-render) ── */
  const apply = useCallback(() => {
    const w = worldRef.current;
    const vp = viewportRef.current;
    if (!w || !vp) return;
    const { x, y, k } = view.current;
    w.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${k})`;
    if (zoomLabelRef.current) zoomLabelRef.current.textContent = `${Math.round(k * 100)}%`;
    const r = miniRectRef.current;
    if (r) {
      r.setAttribute("x", String(-x / k));
      r.setAttribute("y", String(-y / k));
      r.setAttribute("width", String(vp.clientWidth / k));
      r.setAttribute("height", String(vp.clientHeight / k));
    }
  }, []);

  const tweenView = useCallback(
    (to: { x: number; y: number; k: number }, duration = 0.9) => {
      gsap.killTweensOf(view.current);
      if (prefersReducedMotion() || duration === 0) {
        Object.assign(view.current, to);
        apply();
        return;
      }
      gsap.to(view.current, { ...to, duration, ease: "apple", onUpdate: apply });
    },
    [apply],
  );

  /** Enquadra um retângulo do mundo, descontando o painel lateral quando aberto. */
  const fitBox = useCallback(
    (box: { x: number; y: number; w: number; h: number }, opts: { panel?: boolean; maxK?: number; duration?: number } = {}) => {
      const vp = viewportRef.current;
      if (!vp) return;
      const W = vp.clientWidth;
      const H = vp.clientHeight;
      const desktop = W > 900;
      const panelW = opts.panel && desktop ? Math.min(400, W * 0.36) : 0;
      const panelH = opts.panel && !desktop ? H * 0.5 : 0;
      const availW = W - panelW - 48;
      const availH = H - panelH - 96;
      const k = clamp(Math.min(availW / box.w, availH / box.h), MIN_K, opts.maxK ?? 1.25);
      const cx = box.x + box.w / 2;
      const cy = box.y + box.h / 2;
      tweenView({ x: (W - panelW) / 2 - cx * k, y: (H - panelH) / 2 + 16 - cy * k, k }, opts.duration);
    },
    [tweenView],
  );

  const fitAll = useCallback(
    (duration?: number) => {
      const vp = viewportRef.current;
      if (!vp) return;
      if (vp.clientWidth < 700) {
        // no celular, começa no centro com os ramos à vista; o resto se explora
        fitBox({ x: -470, y: -320, w: 940, h: 640 }, { maxK: 0.6, duration });
      } else {
        fitBox(WORLD, { duration });
      }
    },
    [fitBox],
  );

  const subtreeBox = useCallback(
    (b: MapBranch) => {
      const pts = [pos(b.id), ...(collapsed.has(b.id) ? [] : b.children.map((c) => pos(c.id)))];
      const left = b.side === "left";
      const xs = pts.map((p) => p.x);
      const ys = pts.map((p) => p.y);
      const minX = Math.min(...xs) - (left ? 250 : BRANCH_HALF + 10);
      const maxX = Math.max(...xs) + (left ? BRANCH_HALF + 10 : 250);
      return { x: minX, y: Math.min(...ys) - 50, w: maxX - minX, h: Math.max(...ys) - Math.min(...ys) + 100 };
    },
    [pos, collapsed],
  );

  /* ── seleção ── */
  const selectBranch = useCallback(
    (id: string) => {
      const b = MAP_BRANCHES.find((x) => x.id === id)!;
      setSel({ kind: "branch", id });
      if (collapsed.has(id)) {
        setCollapsed((s) => {
          const n = new Set(s);
          n.delete(id);
          return n;
        });
      }
      fitBox(subtreeBox({ ...b }), { panel: true, maxK: 1.2 });
    },
    [collapsed, fitBox, subtreeBox],
  );

  const selectLeaf = useCallback(
    (id: string) => {
      const b = branchOf(id);
      setSel({ kind: "leaf", id, branch: b.id });
      const p = pos(id);
      const left = b.side === "left";
      fitBox({ x: left ? p.x - 260 : p.x - 40, y: p.y - 70, w: 300, h: 140 }, { panel: true, maxK: 1.3 });
    },
    [fitBox, pos],
  );

  const selectCenter = useCallback(() => {
    setSel({ kind: "center" });
    fitBox({ x: -420, y: -300, w: 840, h: 600 }, { panel: true, maxK: 1 });
  }, [fitBox]);

  const reset = useCallback(() => {
    setSel(null);
    setOffsets({});
    setCollapsed(new Set());
    fitAll();
  }, [fitAll]);

  const toggleCollapse = (id: string) =>
    setCollapsed((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  const zoomBy = useCallback(
    (f: number, cx?: number, cy?: number) => {
      const vp = viewportRef.current;
      if (!vp) return;
      const { x, y, k } = view.current;
      const nk = clamp(k * f, MIN_K, MAX_K);
      const px = cx ?? vp.clientWidth / 2;
      const py = cy ?? vp.clientHeight / 2;
      return { x: px - ((px - x) / k) * nk, y: py - ((py - y) / k) * nk, k: nk };
    },
    [],
  );

  /* refs estáveis para os handlers nativos */
  const selectBranchRef = useRef(selectBranch);
  const selectLeafRef = useRef(selectLeaf);
  const selectCenterRef = useRef(selectCenter);
  const zoomByRef = useRef(zoomBy);
  useEffect(() => {
    selectBranchRef.current = selectBranch;
    selectLeafRef.current = selectLeaf;
    selectCenterRef.current = selectCenter;
    zoomByRef.current = zoomBy;
  });

  /* ── ponteiros: arrastar o fundo (pan), arrastar nós, pinça ── */
  useEffect(() => {
    const vp = viewportRef.current;
    if (!vp) return;
    setCoarse(window.matchMedia("(pointer: coarse)").matches);

    const pointers = new Map<number, Pt>();
    let drag: { id: string | null; start: Pt; moved: boolean; last: Pt; ids: string[] } | null = null;
    let pinch: { d0: number; k0: number; v0: { x: number; y: number }; mid: Pt } | null = null;

    const local = (e: PointerEvent): Pt => {
      const r = vp.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };

    const down = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && !engagedRef.current) return;
      if ((e.target as HTMLElement).closest("[data-ui]")) return;
      const p = local(e);
      pointers.set(e.pointerId, p);
      vp.setPointerCapture(e.pointerId);
      gsap.killTweensOf(view.current);
      if (e.pointerType === "mouse") setEngaged(true);

      if (pointers.size === 2) {
        const [a, b] = Array.from(pointers.values());
        pinch = { d0: Math.hypot(a.x - b.x, a.y - b.y), k0: view.current.k, v0: { ...view.current }, mid: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 } };
        drag = null;
        return;
      }
      const nodeEl = (e.target as HTMLElement).closest<HTMLElement>("[data-node]");
      const id = nodeEl?.dataset.node ?? null;
      let ids: string[] = [];
      if (id) {
        const br = MAP_BRANCHES.find((b) => b.id === id);
        ids = br ? [br.id, ...br.children.map((c) => c.id)] : id === MAP_CENTER.id ? [] : [id];
      }
      drag = { id, start: p, moved: false, last: p, ids };
      vp.classList.add("is-grabbing");
    };

    const move = (e: PointerEvent) => {
      if (!pointers.has(e.pointerId)) return;
      const p = local(e);
      pointers.set(e.pointerId, p);

      if (pinch && pointers.size >= 2) {
        const [a, b] = Array.from(pointers.values());
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        const nk = clamp((pinch.k0 * d) / pinch.d0, MIN_K, MAX_K);
        const m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
        const wx = (pinch.mid.x - pinch.v0.x) / pinch.k0;
        const wy = (pinch.mid.y - pinch.v0.y) / pinch.k0;
        view.current = { x: m.x - wx * nk, y: m.y - wy * nk, k: nk };
        apply();
        return;
      }
      if (!drag) return;
      const dx = p.x - drag.last.x;
      const dy = p.y - drag.last.y;
      drag.last = p;
      if (!drag.moved && Math.hypot(p.x - drag.start.x, p.y - drag.start.y) > 5) drag.moved = true;
      if (!drag.moved) return;

      if (drag.ids.length) {
        const k = view.current.k;
        const ids = drag.ids;
        setOffsets((o) => {
          const n = { ...o };
          ids.forEach((id) => {
            const cur = n[id] ?? { x: 0, y: 0 };
            n[id] = { x: cur.x + dx / k, y: cur.y + dy / k };
          });
          return n;
        });
      } else {
        view.current.x += dx;
        view.current.y += dy;
        apply();
      }
    };

    const up = (e: PointerEvent) => {
      if (!pointers.has(e.pointerId)) return;
      pointers.delete(e.pointerId);
      if (pointers.size < 2) pinch = null;
      if (drag && !drag.moved && drag.id && pointers.size === 0) {
        const id = drag.id;
        if (id === MAP_CENTER.id) selectCenterRef.current();
        else if (MAP_BRANCHES.some((b) => b.id === id)) selectBranchRef.current(id);
        else selectLeafRef.current(id);
      }
      if (pointers.size === 0) {
        drag = null;
        vp.classList.remove("is-grabbing");
      }
    };

    const wheel = (e: WheelEvent) => {
      if (!(e.ctrlKey || e.metaKey || engagedRef.current)) return;
      e.preventDefault();
      const r = vp.getBoundingClientRect();
      const f = Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0018));
      const to = zoomByRef.current(f, e.clientX - r.left, e.clientY - r.top);
      if (to) {
        gsap.killTweensOf(view.current);
        view.current = to;
        apply();
      }
    };

    const leave = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && pointers.size === 0) setEngaged(false);
    };

    vp.addEventListener("pointerdown", down);
    vp.addEventListener("pointermove", move);
    vp.addEventListener("pointerup", up);
    vp.addEventListener("pointercancel", up);
    vp.addEventListener("pointerleave", leave);
    vp.addEventListener("wheel", wheel, { passive: false });
    return () => {
      vp.removeEventListener("pointerdown", down);
      vp.removeEventListener("pointermove", move);
      vp.removeEventListener("pointerup", up);
      vp.removeEventListener("pointercancel", up);
      vp.removeEventListener("pointerleave", leave);
      vp.removeEventListener("wheel", wheel);
    };
  }, [apply]);

  /* enquadramento inicial + ao redimensionar */
  useEffect(() => {
    const vp = viewportRef.current;
    if (!vp) return;
    fitAll(0);
    let w = vp.clientWidth;
    const ro = new ResizeObserver(() => {
      if (Math.abs(vp.clientWidth - w) < 2) return;
      w = vp.clientWidth;
      fitAll(0.5);
    });
    ro.observe(vp);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* tela cheia (no próprio site, funciona igual no celular) */
  useEffect(() => {
    lockScroll(full);
    const t = window.setTimeout(() => fitAll(0.6), 60);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (full) setFull(false);
        else setSel(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("keydown", onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [full]);

  /* Lenis não rouba a rolagem enquanto o mapa está em uso */
  useEffect(() => {
    const vp = viewportRef.current;
    if (!vp) return;
    if (engaged) vp.setAttribute("data-lenis-prevent", "");
    else vp.removeAttribute("data-lenis-prevent");
  }, [engaged]);

  /* entrada: conexões se desenham, nós brotam do centro */
  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      ScrollTrigger.create({
        trigger: el,
        start: "top bottom",
        end: "bottom top",
        onLeave: () => setEngaged(false),
        onLeaveBack: () => setEngaged(false),
      });
      if (prefersReducedMotion()) return;
      gsap.from(".mm__head > *", {
        y: 36,
        autoAlpha: 0,
        stagger: 0.08,
        duration: 1,
        ease: "apple",
        scrollTrigger: { trigger: el, start: "top 70%" },
      });
      const tl = gsap.timeline({ scrollTrigger: { trigger: ".mm__frame", start: "top 72%" } });
      /* clearProps: ao fim, o CSS volta a mandar (recolher, destacar, esmaecer) */
      tl.from(".mm-center", { scale: 0.4, autoAlpha: 0, duration: 1.1, ease: "back.out(1.5)", clearProps: "opacity,visibility,transform" })
        .from(".mm-link--branch .mm-link__base", { drawSVG: "0%", duration: 0.9, stagger: 0.06, ease: "power2.inOut", clearProps: "all" }, 0.3)
        .from(".mm-branch", { scale: 0.5, autoAlpha: 0, duration: 0.8, stagger: 0.06, ease: "back.out(1.6)", clearProps: "opacity,visibility,transform" }, 0.6)
        .from(".mm-link--leaf .mm-link__base", { drawSVG: "0%", duration: 0.7, stagger: 0.02, ease: "power2.out", clearProps: "all" }, 0.9)
        .from(".mm-leaf", { autoAlpha: 0, scale: 0.8, duration: 0.6, stagger: 0.02, ease: "apple", clearProps: "opacity,visibility,transform" }, 1.05)
        .from(".mm__ui > *", { autoAlpha: 0, y: 12, duration: 0.6, stagger: 0.05, clearProps: "all" }, 1.2);
    },
    { scope: root },
  );

  /* ── conteúdo do painel ── */
  const panel = useMemo(() => {
    if (!sel) return null;
    if (sel.kind === "center") {
      return { crumb: ["Mapa"], title: MAP_CENTER.label, lead: MAP_CENTER.summary, body: MAP_CENTER.body, ev: "sim" as const, list: MAP_BRANCHES.map((b) => ({ id: b.id, label: b.label, branch: true })) };
    }
    if (sel.kind === "branch") {
      const b = MAP_BRANCHES.find((x) => x.id === sel.id)!;
      const i = MAP_BRANCHES.indexOf(b);
      return { crumb: ["Dopamina", `0${i + 1}`], title: b.label, lead: b.summary, body: b.body, ev: b.ev, list: b.children.map((c) => ({ id: c.id, label: c.label, branch: false })) };
    }
    const b = MAP_BRANCHES.find((x) => x.id === sel.branch)!;
    const leaf = b.children.find((c) => c.id === sel.id) as MapLeaf;
    const idx = b.children.indexOf(leaf);
    const sib = b.children[(idx + 1) % b.children.length];
    return {
      crumb: ["Dopamina", b.label],
      title: leaf.label,
      lead: null,
      body: leaf.text,
      ev: leaf.ev,
      source: leaf.source,
      next: sib,
      parent: b,
      list: [],
    };
  }, [sel]);

  const activeBranch = sel?.kind === "branch" ? sel.id : sel?.kind === "leaf" ? sel.branch : null;
  const activeLeaf = sel?.kind === "leaf" ? sel.id : null;

  // nos nós, onClick só trata o teclado (detail === 0): cliques de ponteiro
  // são resolvidos no pointerup, para separar clique de arrasto

  const c = pos(MAP_CENTER.id);

  return (
    <section className="mm on-dark" id="mapa" ref={root} aria-labelledby="mm-title">
      <div className="container mm__head">
        <div className="sec-head">
          <div className="sec-head__left">
            <p className="eyebrow eyebrow--light">Capítulo 02 · Mapa mental interativo</p>
            <h2 className="section-title" id="mm-title">
              Como a dopamina <em>se conecta</em>
            </h2>
          </div>
          <p className="lead">
            Seis ramificações, mais de trinta conceitos. Clique para abrir explicações, arraste para reorganizar, use a pinça
            ou os controles para aproximar. Cada nó indica o nível de evidência.
          </p>
        </div>
      </div>

      <div className={`mm__frame${full ? " is-full" : ""}${sel ? " has-panel" : ""}`} ref={frameRef}>
        <div
          className={`mm__viewport${engaged ? " is-engaged" : ""}`}
          ref={viewportRef}
          role="application"
          aria-label="Mapa mental da dopamina. Use Tab para navegar pelos nós e Enter para abrir."
          data-cursor-hide
        >
          <div className="mm__world" ref={worldRef}>
            <svg className="mm__links" width="1" height="1" aria-hidden>
              {MAP_BRANCHES.map((b) => {
                const bp = pos(b.id);
                const on = activeBranch === b.id;
                const dim = activeBranch && !on;
                const hidden = collapsed.has(b.id);
                const dir = b.side === "left" ? -1 : 1;
                const out = { x: bp.x + dir * BRANCH_HALF, y: bp.y };
                return (
                  <g key={b.id} className={`${on ? "is-on" : ""}${dim ? " is-dim" : ""}`}>
                    <g className="mm-link mm-link--branch">
                      <path className="mm-link__base" d={curve(c, bp)} />
                      <path className="mm-link__flow" d={curve(c, bp)} />
                    </g>
                    {b.children.map((leaf) => {
                      const lp = pos(leaf.id);
                      return (
                        <g key={leaf.id} className={`mm-link mm-link--leaf${hidden ? " is-hidden" : ""}${activeLeaf === leaf.id ? " is-on" : ""}`}>
                          <path className="mm-link__base" d={curve(out, lp)} />
                          <path className="mm-link__flow" d={curve(out, lp)} />
                        </g>
                      );
                    })}
                  </g>
                );
              })}
            </svg>

            {/* centro */}
            <button
              className={`mm-center${sel?.kind === "center" ? " is-on" : ""}`}
              data-node={MAP_CENTER.id}
              style={{ left: c.x, top: c.y }}
              onClick={(e) => { if (e.detail === 0) selectCenter(); }}
              aria-label="Dopamina — visão geral"
            >
              <span className="mm-center__ring" aria-hidden />
              <span className="mm-center__ring mm-center__ring--2" aria-hidden />
              <Mark size={46} className="mm-center__mark" />
              <span className="mm-center__label">Dopamina</span>
              <span className="mm-center__sub mono">C₈H₁₁NO₂</span>
            </button>

            {MAP_BRANCHES.map((b, i) => {
              const p = pos(b.id);
              const on = activeBranch === b.id;
              const dim = activeBranch && !on;
              const isCollapsed = collapsed.has(b.id);
              return (
                <div key={b.id} className={`mm-group${dim ? " is-dim" : ""}`}>
                  <div className={`mm-branch mm-branch--${b.side}${on ? " is-on" : ""}`} style={{ left: p.x, top: p.y }}>
                    <button className="mm-branch__btn" data-node={b.id} onClick={(e) => { if (e.detail === 0) selectBranch(b.id); }} aria-expanded={!isCollapsed}>
                      <span className="mm-branch__n mono">0{i + 1}</span>
                      <span className="mm-branch__label">{b.label}</span>
                    </button>
                    <button
                      className="mm-branch__toggle"
                      data-ui
                      onClick={() => toggleCollapse(b.id)}
                      aria-label={isCollapsed ? `Expandir ${b.label}` : `Recolher ${b.label}`}
                    >
                      {isCollapsed ? <PlusIcon width={12} height={12} /> : <MinusIcon width={12} height={12} />}
                    </button>
                  </div>
                  {b.children.map((leaf) => {
                    const lp = pos(leaf.id);
                    return (
                      <button
                        key={leaf.id}
                        className={`mm-leaf mm-leaf--${b.side}${isCollapsed ? " is-hidden" : ""}${activeLeaf === leaf.id ? " is-on" : ""}`}
                        data-node={leaf.id}
                        style={{ left: lp.x, top: lp.y }}
                        onClick={(e) => { if (e.detail === 0) selectLeaf(leaf.id); }}
                        tabIndex={isCollapsed ? -1 : 0}
                      >
                        <i className={`mm-leaf__dot ev-dot--${leaf.ev}`} aria-hidden />
                        <span>{leaf.label}</span>
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>

          {/* convite para o toque */}
          {coarse && !engaged && (
            <button className="mm__touch" data-ui onClick={() => setEngaged(true)}>
              <span className="mm__touch-icon" aria-hidden>
                <TargetIcon width={22} height={22} />
              </span>
              Toque para explorar o mapa
            </button>
          )}
        </div>

        {/* controles */}
        <div className="mm__ui" data-ui>
          <div className="mm__tools" role="toolbar" aria-label="Controles do mapa">
            <button onClick={() => tweenView(zoomBy(1.3)!, 0.45)} aria-label="Aproximar">
              <PlusIcon width={18} height={18} />
            </button>
            <span className="mm__zoom mono" ref={zoomLabelRef} aria-live="off">
              100%
            </span>
            <button onClick={() => tweenView(zoomBy(1 / 1.3)!, 0.45)} aria-label="Afastar">
              <MinusIcon width={18} height={18} />
            </button>
            <span className="mm__sep" />
            <button onClick={reset} aria-label="Voltar à visualização central" className="mm__reset">
              <TargetIcon width={18} height={18} />
              <span>Centralizar</span>
            </button>
            <button onClick={() => setFull((f) => !f)} aria-label={full ? "Sair da tela cheia" : "Tela cheia"} aria-pressed={full}>
              {full ? <CloseIcon width={18} height={18} /> : <ExpandIcon width={18} height={18} />}
            </button>
            {coarse && engaged && (
              <button className="mm__done" onClick={() => setEngaged(false)}>
                Concluir
              </button>
            )}
          </div>

          <div className="mm__legend mono" aria-hidden>
            <span>
              <i className="ev-dot--est" /> Estabelecido
            </span>
            <span>
              <i className="ev-dot--hip" /> Hipótese
            </span>
            <span>
              <i className="ev-dot--sim" /> Simplificação
            </span>
          </div>

          <p className="mm__hint mono" aria-hidden>
            {coarse ? "Pinça para zoom · arraste para mover" : engaged ? "Rolagem = zoom · arraste nós e fundo" : "Clique no mapa ou Ctrl + rolagem para zoom"}
          </p>

          <svg
            className="mm__mini"
            viewBox={`${WORLD.x} ${WORLD.y} ${WORLD.w} ${WORLD.h}`}
            onClick={(e) => {
              const vp = viewportRef.current;
              if (!vp) return;
              const r = e.currentTarget.getBoundingClientRect();
              const wx = WORLD.x + ((e.clientX - r.left) / r.width) * WORLD.w;
              const wy = WORLD.y + ((e.clientY - r.top) / r.height) * WORLD.h;
              const k = view.current.k;
              tweenView({ x: vp.clientWidth / 2 - wx * k, y: vp.clientHeight / 2 - wy * k, k }, 0.6);
            }}
            aria-label="Minimapa: clique para navegar"
            role="img"
          >
            {MAP_BRANCHES.map((b) => (
              <g key={b.id}>
                <circle cx={pos(b.id).x} cy={pos(b.id).y} r="26" className="mm__mini-branch" />
                {!collapsed.has(b.id) && b.children.map((leaf) => <circle key={leaf.id} cx={pos(leaf.id).x} cy={pos(leaf.id).y} r="12" />)}
              </g>
            ))}
            <circle cx={c.x} cy={c.y} r="44" className="mm__mini-center" />
            <rect ref={miniRectRef} className="mm__mini-view" x="0" y="0" width="0" height="0" rx="12" />
          </svg>
        </div>

        {/* painel de detalhes */}
        <aside className={`mm__panel${panel ? " is-open" : ""}`} aria-live="polite" data-ui>
          {panel && (
            <div className="mm__panel-inner" key={sel ? JSON.stringify(sel) : "none"}>
              <div className="mm__panel-top">
                <p className="mm__crumb mono">{panel.crumb.join(" / ")}</p>
                <button className="mm__close" onClick={() => setSel(null)} aria-label="Fechar detalhes">
                  <CloseIcon width={18} height={18} />
                </button>
              </div>
              <h3>{panel.title}</h3>
              {panel.lead && <p className="mm__lead">{panel.lead}</p>}
              <p className="mm__body">{panel.body}</p>
              <div className="mm__meta">
                <span className={`ev ev--${panel.ev}`}>{EVIDENCE_LABEL[panel.ev]}</span>
                {"source" in panel && panel.source && <span className="mm__src mono">{panel.source}</span>}
              </div>
              {panel.list.length > 0 && (
                <ul className="mm__list">
                  {panel.list.map((it) => (
                    <li key={it.id}>
                      <button onClick={() => (it.branch ? selectBranch(it.id) : selectLeaf(it.id))}>
                        <span>{it.label}</span>
                        <PlusIcon width={14} height={14} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              {"next" in panel && panel.next && (
                <div className="mm__nav">
                  <button className="link-arrow" onClick={() => selectBranch(panel.parent!.id)}>
                    ← {panel.parent!.label}
                  </button>
                  <button className="link-arrow" onClick={() => selectLeaf(panel.next!.id)}>
                    Próximo: {panel.next.label} →
                  </button>
                </div>
              )}
            </div>
          )}
        </aside>
      </div>

      {/* atalhos de ramificação — ótimos no celular */}
      <div className="container">
        <nav className="mm__chips" aria-label="Ramificações do mapa">
          {MAP_BRANCHES.map((b, i) => (
            <button key={b.id} className={activeBranch === b.id ? "is-on" : undefined} onClick={() => selectBranch(b.id)}>
              <span className="mono">0{i + 1}</span> {b.label}
            </button>
          ))}
        </nav>
      </div>
    </section>
  );
}
