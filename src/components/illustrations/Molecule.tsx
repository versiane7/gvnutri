/**
 * Fórmula estrutural da dopamina (3,4-di-hidroxifeniletilamina) em
 * esqueleto: anel catecol com as duas hidroxilas e a cadeia etilamina.
 */
export function Molecule({ className }: { className?: string }) {
  // hexágono com vértice para cima, centro (190, 210), raio 70
  const R = 70;
  const cx = 190;
  const cy = 210;
  const v = Array.from({ length: 6 }, (_, i) => {
    const a = ((-90 + i * 60) * Math.PI) / 180;
    return [cx + R * Math.cos(a), cy + R * Math.sin(a)] as const;
  });
  const hex = `M${v.map((p) => p.map((n) => n.toFixed(1)).join(" ")).join("L")}Z`;
  // ligações duplas internas (alternadas)
  const inner = [0, 2, 4].map((i) => {
    const a = v[i];
    const b = v[(i + 1) % 6];
    const k = 0.78;
    const mx = (p: number, c: number) => c + (p - c) * k;
    return `M${mx(a[0], cx)} ${mx(a[1], cy)}L${mx(b[0], cx)} ${mx(b[1], cy)}`;
  });
  // v[4] = superior esquerdo, v[5] = topo... usamos v[4] e v[3] para OH
  const oh1 = v[5]; // superior-esquerdo
  const oh2 = v[4]; // inferior-esquerdo
  const chain0 = v[1]; // direita-superior

  return (
    <svg className={className} viewBox="0 0 520 400" role="img" aria-label="Fórmula estrutural da dopamina">
      <path d={hex} className="mol-bond mol-ring" />
      {inner.map((d, i) => (
        <path key={i} d={d} className="mol-bond mol-bond--inner" />
      ))}
      {/* hidroxilas */}
      <path d={`M${oh1[0]} ${oh1[1]}L${oh1[0] - 52} ${oh1[1] - 30}`} className="mol-bond" />
      <path d={`M${oh2[0]} ${oh2[1]}L${oh2[0] - 52} ${oh2[1] + 30}`} className="mol-bond" />
      <text x={oh1[0] - 64} y={oh1[1] - 36} className="mol-atom" textAnchor="end">
        HO
      </text>
      <text x={oh2[0] - 64} y={oh2[1] + 46} className="mol-atom" textAnchor="end">
        HO
      </text>
      {/* etilamina */}
      <path
        d={`M${chain0[0]} ${chain0[1]}L${chain0[0] + 60} ${chain0[1] + 35}L${chain0[0] + 120} ${chain0[1]}L${chain0[0] + 180} ${chain0[1] + 35}`}
        className="mol-bond mol-chain"
      />
      <text x={chain0[0] + 190} y={chain0[1] + 50} className="mol-atom mol-atom--n">
        NH₂
      </text>
      <circle cx={chain0[0] + 182} cy={chain0[1] + 36} r="6" className="mol-n" />

      {/* cotas */}
      <path d="M100 330H280" className="mol-dim" />
      <path d="M100 324v12M280 324v12" className="mol-dim" />
      <text x="190" y="356" className="mol-cap" textAnchor="middle">
        ANEL CATECOL
      </text>
      <path d={`M${chain0[0] + 10} 330H${chain0[0] + 230}`} className="mol-dim" />
      <path d={`M${chain0[0] + 10} 324v12M${chain0[0] + 230} 324v12`} className="mol-dim" />
      <text x={chain0[0] + 120} y="356" className="mol-cap" textAnchor="middle">
        ETILAMINA
      </text>
    </svg>
  );
}
