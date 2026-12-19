import type { SceneId } from "@/data/everyday";

/**
 * Cenas do cotidiano — ilustração editorial monocromática (verde, grafite
 * e branco), traço de 2px e animações em CSS (ver everyday.css).
 * viewBox 400 × 300 em todas, para que convivam lado a lado.
 */

const Arm = ({ d, w = 14 }: { d: string; w?: number }) => (
  <>
    <path d={d} className="sc-limb-o" strokeWidth={w + 4} />
    <path d={d} className="sc-limb" strokeWidth={w} />
  </>
);

function Social() {
  return (
    <>
      <circle cx="196" cy="168" r="112" className="sc-bg" />
      <path d="M110 300C110 236 146 208 196 208C246 208 282 236 282 300Z" className="sc-cloth" />
      <path d="M176 210C182 226 210 226 216 210" className="sc-line" />
      <rect x="185" y="178" width="22" height="34" rx="9" className="sc-skin" />
      <circle cx="196" cy="156" r="32" className="sc-skin" />
      <path d="M163 152C160 122 184 106 204 108C230 110 240 130 234 152C224 138 206 134 190 140C178 144 170 150 163 152Z" className="sc-dark" />
      <path d="M184 166h8M204 166h8" className="sc-line" />
      <path d="M192 182c4 2 8 2 12 0" className="sc-line" />
      <Arm d="M246 236C262 222 262 200 252 186" />
      <g className="sc-phone">
        <rect x="236" y="136" width="34" height="58" rx="7" className="sc-dark" />
        <rect x="240" y="142" width="26" height="44" rx="3" className="sc-screen" />
        <circle cx="253" cy="164" r="20" className="sc-ring" />
      </g>
      <circle cx="252" cy="190" r="8" className="sc-skin" />
      {/* notificações subindo */}
      <g className="sc-float sc-float--1">
        <rect x="290" y="112" width="62" height="34" rx="17" className="sc-card" />
        <path d="M306 125c-3-4-9-1-7 4l7 6 7-6c2-5-4-8-7-4Z" className="sc-heart" />
        <text x="320" y="134" className="sc-t">
          +24
        </text>
      </g>
      <g className="sc-float sc-float--2">
        <rect x="300" y="66" width="70" height="30" rx="10" className="sc-card" />
        <path d="M312 76h30M312 86h18" className="sc-line sc-line--thin" />
        <circle cx="358" cy="81" r="5" className="sc-dot" />
      </g>
      <g className="sc-float sc-float--3">
        <circle cx="300" cy="40" r="14" className="sc-card" />
        <path d="M294 40h12M300 34v12" className="sc-line" />
      </g>
    </>
  );
}

function Food() {
  return (
    <>
      <circle cx="206" cy="150" r="112" className="sc-bg" />
      {/* pessoa */}
      <path d="M40 300C40 236 72 206 116 206C160 206 186 236 186 300Z" className="sc-cloth" />
      <rect x="104" y="176" width="22" height="34" rx="9" className="sc-skin" />
      <circle cx="118" cy="150" r="32" className="sc-skin" />
      <path d="M86 150C82 118 108 104 128 106C150 108 156 126 152 136C140 128 120 126 104 132C96 136 90 144 86 150Z" className="sc-dark" />
      <path d="M128 156h9" className="sc-line" />
      <path d="M134 172c4 1 6 0 8-2" className="sc-line" />
      <Arm d="M160 238C190 232 210 226 222 214" />
      <path d="M226 212L262 190" className="sc-line sc-line--bold" />
      <path d="M258 184l10-6M262 190l10-6M264 196l10-6" className="sc-line sc-line--thin" />
      {/* mesa e prato */}
      <path d="M0 252H400" className="sc-line sc-line--bold" />
      <ellipse cx="290" cy="246" rx="82" ry="12" className="sc-card" />
      {/* hambúrguer */}
      <path d="M244 236h92c0 8-8 12-16 12h-60c-8 0-16-4-16-12Z" className="sc-dark" />
      <path d="M240 226c10 6 20-2 30 2s20 6 30 0 20 4 40-2v6h-100Z" className="sc-accent-fill" />
      <path d="M246 222c0-30 88-30 88 0Z" className="sc-cloth" />
      <path d="M270 206l4-3M290 200l4 2M310 206l3-3" className="sc-line sc-line--white" />
      {/* aroma: a pista que antecipa */}
      <g className="sc-steam">
        <path d="M270 180c-8-10 8-18 0-30s8-18 0-28" className="sc-line sc-line--green" />
        <path d="M296 176c-8-10 8-18 0-30s8-18 0-28" className="sc-line sc-line--green" />
        <path d="M322 180c-8-10 8-18 0-30s8-18 0-28" className="sc-line sc-line--green" />
      </g>
      <circle cx="290" cy="226" r="70" className="sc-cue" />
    </>
  );
}

function Exercise() {
  return (
    <>
      <circle cx="200" cy="150" r="112" className="sc-bg" />
      <path d="M20 262H380" className="sc-line sc-line--bold" />
      <g className="sc-speed">
        <path d="M40 120h60M24 150h70M50 180h50" className="sc-line sc-line--green" />
      </g>
      <g className="sc-runner">
        {/* perna de trás */}
        <Arm d="M196 168L168 206L128 214" w={16} />
        {/* braço de trás */}
        <Arm d="M214 112L188 134L176 118" />
        {/* tronco */}
        <path d="M214 108L196 168" className="sc-limb-o" strokeWidth="34" />
        <path d="M214 108L196 168" className="sc-torso" strokeWidth="30" />
        {/* perna da frente */}
        <Arm d="M198 170L238 196L228 248" w={16} />
        <path d="M222 250h20" className="sc-line sc-line--bold" />
        <path d="M120 216l-6 12" className="sc-line sc-line--bold" />
        {/* braço da frente */}
        <Arm d="M214 112L240 140L262 124" />
        <circle cx="264" cy="122" r="8" className="sc-skin" />
        {/* cabeça */}
        <circle cx="226" cy="80" r="24" className="sc-skin" />
        <path d="M204 78C202 56 222 46 238 52C248 56 250 66 246 72C236 66 222 68 212 74Z" className="sc-dark" />
        <path d="M236 84h7" className="sc-line" />
      </g>
      {/* ECG — atividade */}
      <path d="M270 210h30l10-26 14 50 12-36 8 12h40" className="sc-ecg" />
    </>
  );
}

function Games() {
  return (
    <>
      <circle cx="210" cy="150" r="112" className="sc-bg" />
      {/* tela */}
      <rect x="196" y="58" width="176" height="122" rx="10" className="sc-dark" />
      <rect x="206" y="68" width="156" height="92" rx="4" className="sc-screen" />
      <path d="M216 140h40v10h-40zM270 124h34v26h-34zM318 112h34v38h-34z" className="sc-cloth" />
      <path d="M286 112l3 7 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z" className="sc-star" />
      <rect x="216" y="80" width="80" height="7" rx="3.5" className="sc-xp-bg" />
      <rect x="216" y="80" width="80" height="7" rx="3.5" className="sc-xp" />
      <text x="304" y="88" className="sc-t sc-t--white">
        LV 12
      </text>
      <path d="M270 180h28l8 22h-44Z" className="sc-dark" />
      <g className="sc-pop">
        <text x="322" y="54" className="sc-t">
          +100
        </text>
      </g>
      {/* pessoa de costas */}
      <path d="M44 300C44 230 80 198 128 198C176 198 208 230 208 300Z" className="sc-cloth" />
      <circle cx="128" cy="160" r="34" className="sc-dark" />
      <path d="M100 168c-6 6-4 18 6 18" className="sc-line" />
      <Arm d="M176 236C196 228 206 224 214 218" />
      <Arm d="M84 240C100 246 140 236 160 226" />
      <g className="sc-pad">
        <rect x="150" y="208" width="66" height="30" rx="15" className="sc-card" />
        <path d="M164 223h12M170 217v12" className="sc-line" />
        <circle cx="198" cy="219" r="3.5" className="sc-dot" />
        <circle cx="206" cy="227" r="3.5" className="sc-dot" />
      </g>
    </>
  );
}

function Goals() {
  const steps = [0, 1, 2, 3, 4];
  return (
    <>
      <circle cx="200" cy="150" r="112" className="sc-bg" />
      {steps.map((i) => (
        <rect key={i} x={60 + i * 56} y={250 - (i + 1) * 34} width="56" height={(i + 1) * 34} className={i < 3 ? "sc-step is-done" : "sc-step"} />
      ))}
      {steps.map((i) => (
        <circle key={i} cx={88 + i * 56} cy={250 - (i + 1) * 34 - 14} r="5" className={i < 3 ? "sc-mile is-done" : "sc-mile"} />
      ))}
      <path d="M20 250H380" className="sc-line sc-line--bold" />
      {/* bandeira */}
      <path d="M312 80V30" className="sc-line sc-line--bold" />
      <path className="sc-flag" d="M312 30h46l-10 12 10 12h-46Z" />
      {/* pessoa subindo */}
      <g className="sc-climber">
        <Arm d="M206 134L222 150L240 140" w={11} />
        <Arm d="M196 160L208 186L230 182" w={13} />
        <Arm d="M196 160L188 188L198 216" w={13} />
        <path d="M204 114L196 160" className="sc-limb-o" strokeWidth="28" />
        <path d="M204 114L196 160" className="sc-torso" strokeWidth="24" />
        <Arm d="M206 120L188 142L200 156" w={11} />
        <circle cx="210" cy="92" r="20" className="sc-skin" />
        <path d="M192 90C190 72 206 64 220 68C228 72 230 80 226 84C218 80 206 82 198 88Z" className="sc-dark" />
      </g>
      <path d="M88 202C150 160 230 130 300 66" className="sc-path" />
    </>
  );
}

function People() {
  return (
    <>
      <circle cx="200" cy="160" r="112" className="sc-bg" />
      {/* pessoa A */}
      <path d="M40 300C40 240 70 214 110 214C150 214 172 240 172 300Z" className="sc-cloth" />
      <rect x="99" y="186" width="20" height="32" rx="8" className="sc-skin" />
      <circle cx="112" cy="164" r="30" className="sc-skin" />
      <path d="M82 166C78 132 104 122 122 126C142 130 146 146 140 156C130 146 112 144 98 152Z" className="sc-dark" />
      <path d="M124 168h7M126 184c4 2 8 0 10-3" className="sc-line" />
      {/* pessoa B */}
      <path d="M228 300C228 240 252 214 292 214C332 214 362 240 362 300Z" className="sc-dark-cloth" />
      <rect x="282" y="186" width="20" height="32" rx="8" className="sc-skin" />
      <circle cx="290" cy="164" r="30" className="sc-skin" />
      <path d="M262 170C254 140 270 124 292 124C316 124 326 142 322 168C316 150 300 142 284 146C274 150 266 160 262 170Z" className="sc-dark" />
      <path d="M270 168h-7M266 184c-4 2-8 0-10-3" className="sc-line" />
      <Arm d="M248 248C232 236 228 222 236 210" w={12} />
      {/* balões */}
      <g className="sc-float sc-float--1">
        <path d="M150 74h70a12 12 0 0 1 12 12v22a12 12 0 0 1-12 12h-46l-14 12v-12h-10a12 12 0 0 1-12-12V86a12 12 0 0 1 12-12Z" className="sc-card" />
        <path d="M160 92h50M160 102h32" className="sc-line sc-line--thin" />
      </g>
      <g className="sc-float sc-float--2">
        <path d="M236 30h44a12 12 0 0 1 12 12v16a12 12 0 0 1-12 12h-6v12l-14-12h-24a12 12 0 0 1-12-12V42a12 12 0 0 1 12-12Z" className="sc-cloth-card" />
        <path d="M252 46c-3-4-9-1-7 4l7 6 7-6c2-5-4-8-7-4Z" className="sc-heart sc-heart--white" />
      </g>
      <g className="sc-spark">
        <path d="M200 150l3 8 8 3-8 3-3 8-3-8-8-3 8-3Z" className="sc-star" />
        <path d="M330 104l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z" className="sc-star" />
      </g>
    </>
  );
}

const MAP: Record<SceneId, () => React.JSX.Element> = {
  social: Social,
  food: Food,
  exercise: Exercise,
  games: Games,
  goals: Goals,
  people: People,
};

export function SceneArt({ id, className }: { id: SceneId; className?: string }) {
  const C = MAP[id];
  return (
    <svg className={`scene scene--${id}${className ? ` ${className}` : ""}`} viewBox="0 0 400 300" aria-hidden>
      <C />
    </svg>
  );
}
