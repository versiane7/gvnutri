import { SITE } from "@/data/site";

/**
 * Marca GV Nutrition — o emblema do Instagram (@gvnutrition_):
 * disco preto, aro fino dourado, "GV" em serifa clara e a linha de
 * pulso dourada (o batimento / o sinal da dopamina) logo abaixo.
 * Com `detail` (tamanhos grandes) aparece também "NUTRITION".
 */
export function Mark({
  className,
  size = 40,
  detail = size >= 72,
}: {
  className?: string;
  size?: number;
  detail?: boolean;
}) {
  const gvY = detail ? 55 : 58;
  const pulseY = detail ? 64 : 70;
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 100 100" fill="none" aria-hidden>
      <circle cx="50" cy="50" r="50" fill="#0e1016" />
      <circle cx="50" cy="50" r="46" stroke="#f5a623" strokeOpacity=".55" strokeWidth={detail ? 0.9 : 1.6} />
      <text
        x="50"
        y={gvY}
        textAnchor="middle"
        fill="#ececec"
        fontSize={detail ? 38 : 44}
        fontWeight={500}
        letterSpacing="-1"
        style={{ fontFamily: "var(--font-serif), 'Cormorant Garamond', Georgia, 'Times New Roman', serif" }}
      >
        GV
      </text>
      <path
        d={`M22 ${pulseY}H43l3-5 4 9 3.5-6 2 2H78`}
        stroke="#f5a623"
        strokeWidth={detail ? 1.6 : 2.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {detail && (
        <text
          x="50.8"
          y="78"
          textAnchor="middle"
          fill="#d9d6cf"
          fontSize="5.6"
          fontWeight={600}
          letterSpacing="2.6"
          style={{ fontFamily: "var(--font-manrope), Manrope, system-ui, sans-serif" }}
        >
          NUTRITION
        </text>
      )}
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={`logo${className ? ` ${className}` : ""}`}>
      <Mark className="logo__mark" />
      <span className="logo__type">
        <span className="logo__b">{SITE.name}</span>
        <span className="logo__a">{SITE.tagline}</span>
      </span>
    </span>
  );
}
