/** Regiões do sistema dopaminérgico — usadas no hero, no atlas e no mapa. */

export type RegionId = "pfc" | "nac" | "str" | "vta" | "sn";
export type Evidence = "est" | "hip" | "sim";

export const EVIDENCE_LABEL: Record<Evidence, string> = {
  est: "Evidência estabelecida",
  hip: "Hipótese em debate",
  sim: "Explicação simplificada",
};

export interface Region {
  id: RegionId;
  short: string;
  name: string;
  latin: string;
  summary: string;
  body: string;
  pathway: string;
  ev: Evidence;
}

export const REGIONS: Region[] = [
  {
    id: "vta",
    short: "ATV",
    name: "Área tegmental ventral",
    latin: "Area tegmentalis ventralis · grupo A10",
    summary: "A principal origem da dopamina ligada à motivação.",
    body:
      "Aglomerado de neurônios no mesencéfalo que dá origem às vias mesolímbica (para o núcleo accumbens, a amígdala e o hipocampo) e mesocortical (para o córtex pré-frontal). Disparos rápidos — fásicos — desses neurônios acompanham o erro de previsão de recompensa: aumentam quando algo é melhor do que o esperado e diminuem quando é pior.",
    pathway: "Origem das vias mesolímbica e mesocortical",
    ev: "est",
  },
  {
    id: "sn",
    short: "SN",
    name: "Substância negra",
    latin: "Substantia nigra pars compacta · grupo A9",
    summary: "Fonte da dopamina do estriado dorsal: movimento e aprendizado de ações.",
    body:
      "Seus neurônios dopaminérgicos projetam para o núcleo caudado e o putâmen pela via nigroestriatal. Essa via é essencial para iniciar e ajustar movimentos e para consolidar sequências de ações. A degeneração desses neurônios é a característica central da doença de Parkinson.",
    pathway: "Origem da via nigroestriatal",
    ev: "est",
  },
  {
    id: "nac",
    short: "NAc",
    name: "Núcleo accumbens",
    latin: "Nucleus accumbens · estriado ventral",
    summary: "Onde pistas e expectativas viram disposição para agir.",
    body:
      "Principal componente do estriado ventral. Recebe dopamina da área tegmental ventral e integra sinais do córtex pré-frontal, da amígdala e do hipocampo. A dopamina aqui está mais ligada ao 'querer' — o esforço e a atração por uma recompensa — do que ao prazer em si. Divide-se em duas sub-regiões, core (núcleo) e shell (concha).",
    pathway: "Alvo principal da via mesolímbica",
    ev: "est",
  },
  {
    id: "pfc",
    short: "CPF",
    name: "Córtex pré-frontal",
    latin: "Cortex praefrontalis",
    summary: "Planejamento, memória de trabalho e controle cognitivo.",
    body:
      "Recebe a via mesocortical. A dopamina, sobretudo por receptores D1, ajusta a memória de trabalho e a capacidade de manter um objetivo apesar de distrações. A relação tem formato de U invertido: níveis muito baixos ou muito altos prejudicam o desempenho — o ponto ótimo varia entre pessoas e tarefas.",
    pathway: "Alvo da via mesocortical",
    ev: "est",
  },
  {
    id: "str",
    short: "ED",
    name: "Estriado dorsal",
    latin: "Nucleus caudatus + putamen",
    summary: "Seleção de ações e formação de hábitos.",
    body:
      "Formado pelo núcleo caudado e pelo putâmen. Recebe a via nigroestriatal e participa da escolha entre ações possíveis e do aprendizado de procedimentos. Com a repetição, o controle de um comportamento tende a migrar de circuitos orientados a objetivos para circuitos de hábito no estriado dorsolateral.",
    pathway: "Alvo da via nigroestriatal",
    ev: "est",
  },
];

export const regionById = (id: RegionId) => REGIONS.find((r) => r.id === id)!;

export const PATHWAYS = [
  { id: "meso-limbic", name: "Via mesolímbica", from: "ATV", to: "Núcleo accumbens", role: "Motivação, saliência de incentivo e aprendizado por recompensa" },
  { id: "meso-cortical", name: "Via mesocortical", from: "ATV", to: "Córtex pré-frontal", role: "Memória de trabalho, atenção e controle cognitivo" },
  { id: "nigro-striatal", name: "Via nigroestriatal", from: "Substância negra", to: "Estriado dorsal", role: "Movimento, seleção de ações e hábitos" },
] as const;
