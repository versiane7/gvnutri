import { Mark } from "@/components/brand/Logo";

const TERMS = [
  "Motivação",
  "Recompensa",
  "Antecipação",
  "Aprendizado",
  "Hábitos",
  "Atenção",
  "Erro de previsão",
  "Esforço",
  "Novidade",
  "Controle cognitivo",
];

/** Faixa contínua de conceitos — duplicada para o loop não ter emenda. */
export function Ticker() {
  const group = (hidden: boolean) => (
    <div className="ticker__group" aria-hidden={hidden || undefined}>
      {TERMS.map((t, i) => (
        <span key={t} style={{ display: "contents" }}>
          <span className={`ticker__item${i % 3 === 1 ? " is-alt" : ""}`}>{t}</span>
          <Mark className="ticker__sep" size={26} />
        </span>
      ))}
    </div>
  );
  return (
    <div className="ticker" role="marquee" aria-label="Conceitos centrais: motivação, recompensa, antecipação, aprendizado, hábitos e atenção">
      <div className="ticker__track">
        {group(false)}
        {group(true)}
      </div>
    </div>
  );
}
