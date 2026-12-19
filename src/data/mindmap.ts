import type { Evidence } from "@/data/brain";

export interface MapLeaf {
  id: string;
  label: string;
  text: string;
  ev: Evidence;
  source?: string;
}

export interface MapBranch {
  id: string;
  label: string;
  summary: string;
  body: string;
  ev: Evidence;
  side: "left" | "right";
  children: MapLeaf[];
}

export const MAP_CENTER = {
  id: "dopamina",
  label: "Dopamina",
  summary: "Neuromodulador que sinaliza valor, expectativa e prontidão para agir.",
  body:
    "A dopamina não carrega uma 'sensação'. Ela ajusta como outros circuitos processam informação: reforça o que deu certo, destaca o que parece promissor e modula a disposição para gastar esforço. Explore as seis ramificações para ver como isso aparece na motivação, na recompensa, nos hábitos, no foco, nos estímulos do dia a dia e nas estruturas do cérebro.",
};

export const MAP_BRANCHES: MapBranch[] = [
  {
    id: "motivacao",
    label: "Motivação",
    side: "left",
    summary: "A disposição para investir esforço em busca de um objetivo.",
    body:
      "Na via mesolímbica, a dopamina regula o quanto estamos dispostos a trabalhar por algo. Ela está mais ligada ao 'querer' — à atração e ao esforço — do que ao prazer de obter.",
    ev: "est",
    children: [
      {
        id: "mot-1",
        label: "Busca por objetivos",
        text: "Sinais dopaminérgicos no estriado ventral ajudam a direcionar o comportamento para metas que o cérebro aprendeu a valorizar.",
        ev: "est",
      },
      {
        id: "mot-2",
        label: "Antecipação de recompensas",
        text: "A atividade dopaminérgica aumenta diante de pistas que anunciam uma recompensa — antes mesmo de ela chegar.",
        ev: "est",
        source: "Schultz, Dayan & Montague, 1997",
      },
      {
        id: "mot-3",
        label: "Disposição para agir",
        text: "Em animais, reduzir a dopamina no núcleo accumbens leva a escolher opções que exigem menos esforço, mesmo quando valem menos.",
        ev: "est",
        source: "Salamone & Correa, 2012",
      },
      {
        id: "mot-4",
        label: "Persistência",
        text: "Em ratos, os níveis de dopamina no accumbens acompanham o valor do trabalho em curso, o que pode ajudar a sustentar a ação ao longo do tempo.",
        ev: "hip",
        source: "Hamid et al., 2016",
      },
      {
        id: "mot-5",
        label: "Comportamento direcionado a objetivos",
        text: "Envolve o córtex pré-frontal e o estriado dorsomedial, que avaliam se uma ação ainda leva ao resultado desejado — e permitem mudar de estratégia.",
        ev: "est",
      },
    ],
  },
  {
    id: "recompensa",
    label: "Recompensa",
    side: "left",
    summary: "Aprender com as consequências comparando o esperado com o obtido.",
    body:
      "O sinal dopaminérgico mais famoso é o erro de previsão de recompensa: a diferença entre o que acontece e o que se esperava. É um sinal de ensino, que atualiza o valor de pistas e ações.",
    ev: "est",
    children: [
      {
        id: "rec-1",
        label: "Aprendizado por recompensa",
        text: "O cérebro ajusta o valor atribuído a ações e pistas a partir das consequências que elas produzem.",
        ev: "est",
      },
      {
        id: "rec-2",
        label: "Previsão de resultados",
        text: "Depois do aprendizado, neurônios dopaminérgicos passam a responder à pista que prevê a recompensa, e não mais à recompensa em si.",
        ev: "est",
        source: "Schultz, Dayan & Montague, 1997",
      },
      {
        id: "rec-3",
        label: "Reforço de comportamentos",
        text: "A dopamina facilita a plasticidade nas sinapses entre córtex e estriado, fortalecendo as ações que antecederam um bom resultado.",
        ev: "est",
      },
      {
        id: "rec-4",
        label: "Erro de previsão de recompensa",
        text: "Melhor que o esperado: rajada de disparos. Como esperado: nenhuma mudança. Pior que o esperado: pausa na atividade.",
        ev: "est",
        source: "Schultz, Dayan & Montague, 1997",
      },
      {
        id: "rec-5",
        label: "Expectativa e satisfação",
        text: "Recompensas totalmente previstas geram pouca resposta dopaminérgica — uma das razões pelas quais a novidade perde força com a repetição.",
        ev: "sim",
      },
    ],
  },
  {
    id: "habitos",
    label: "Hábitos",
    side: "left",
    summary: "Quando a repetição transforma escolhas em respostas automáticas.",
    body:
      "A dopamina participa do aprendizado que, com a repetição, desloca o controle de um comportamento de circuitos deliberativos para circuitos de hábito no estriado dorsal.",
    ev: "est",
    children: [
      {
        id: "hab-1",
        label: "Repetição de comportamentos",
        text: "Ações repetidas no mesmo contexto passam a exigir cada vez menos deliberação.",
        ev: "est",
      },
      {
        id: "hab-2",
        label: "Formação de associações",
        text: "Pistas do ambiente — lugar, horário, objetos, estados emocionais — ficam ligadas à ação e ao resultado que ela costuma produzir.",
        ev: "est",
      },
      {
        id: "hab-3",
        label: "Automatização de respostas",
        text: "Com o treino, o controle tende a migrar do estriado dorsomedial para o dorsolateral, e a ação passa a ser disparada pela pista.",
        ev: "est",
        source: "Graybiel, 2008",
      },
      {
        id: "hab-4",
        label: "Aprendizado comportamental",
        text: "Num estudo com voluntários, um hábito simples levou em média 66 dias para ficar automático — com grande variação, de 18 a 254 dias.",
        ev: "est",
        source: "Lally et al., 2010",
      },
    ],
  },
  {
    id: "foco",
    label: "Foco e atenção",
    side: "right",
    summary: "Manter informações em mente e resistir a distrações.",
    body:
      "No córtex pré-frontal, a dopamina ajusta a memória de trabalho e o controle cognitivo. A relação segue um U invertido: o desempenho piora tanto com pouca quanto com muita dopamina.",
    ev: "est",
    children: [
      {
        id: "foc-1",
        label: "Regulação da atenção",
        text: "A dopamina ajuda a priorizar estímulos relevantes — os mais salientes ou associados a recompensas.",
        ev: "est",
      },
      {
        id: "foc-2",
        label: "Memória de trabalho",
        text: "Receptores D1 no córtex pré-frontal modulam a capacidade de manter uma informação 'em mente' por alguns segundos.",
        ev: "est",
      },
      {
        id: "foc-3",
        label: "Controle cognitivo",
        text: "Curva em U invertido: tanto o excesso quanto a falta de dopamina pré-frontal prejudicam o desempenho, e o ponto ótimo varia entre pessoas.",
        ev: "est",
        source: "Cools & D'Esposito, 2011",
      },
      {
        id: "foc-4",
        label: "Funções executivas",
        text: "Planejamento, flexibilidade e inibição dependem de circuitos frontoestriatais modulados pela dopamina. Medicamentos para TDAH agem, em parte, sobre dopamina e noradrenalina.",
        ev: "est",
      },
    ],
  },
  {
    id: "estimulos",
    label: "Estímulos",
    side: "right",
    summary: "Experiências do cotidiano que recrutam o sistema de recompensa.",
    body:
      "Muitas experiências comuns envolvem os circuitos de recompensa. Isso não as torna 'vícios': o sistema existe justamente para aprender com o que é relevante. O que importa é o padrão, o contexto e o impacto na vida da pessoa.",
    ev: "sim",
    children: [
      {
        id: "est-1",
        label: "Redes sociais",
        text: "Curtidas e comentários funcionam como recompensas sociais de chegada imprevisível. O ritmo de postagens segue padrões previstos por modelos de aprendizado por recompensa.",
        ev: "est",
        source: "Lindström et al., 2021",
      },
      {
        id: "est-2",
        label: "Jogos",
        text: "Um estudo com PET registrou liberação de dopamina no estriado durante um videogame. Metas, progresso e recompensas variáveis fazem parte do design.",
        ev: "est",
        source: "Koepp et al., 1998",
      },
      {
        id: "est-3",
        label: "Alimentação",
        text: "Comer libera dopamina no estriado. Alimentos muito palatáveis e suas pistas — cheiro, embalagem, horário — ganham forte valor de incentivo.",
        ev: "est",
        source: "Small et al., 2003",
      },
      {
        id: "est-4",
        label: "Novidades",
        text: "Estímulos novos ativam a região da substância negra e da área tegmental ventral mesmo sem recompensa associada.",
        ev: "est",
        source: "Bunzeck & Düzel, 2006",
      },
      {
        id: "est-5",
        label: "Interações sociais",
        text: "Aprovação, reconhecimento e cooperação recrutam o estriado ventral, de modo semelhante a outras recompensas.",
        ev: "est",
        source: "Meshi, Tamir & Heekeren, 2015",
      },
      {
        id: "est-6",
        label: "Atividade física",
        text: "A dopamina participa do controle motor. Em roedores, a corrida voluntária tem propriedades de recompensa e altera a via mesolímbica; em humanos, os mecanismos ainda são estudados.",
        ev: "hip",
        source: "Greenwood et al., 2011",
      },
    ],
  },
  {
    id: "cerebro",
    label: "Cérebro",
    side: "right",
    summary: "As estruturas que produzem e recebem dopamina.",
    body:
      "Dois núcleos do mesencéfalo concentram a maior parte dos neurônios dopaminérgicos e projetam para o estriado e o córtex por três vias principais: mesolímbica, mesocortical e nigroestriatal.",
    ev: "est",
    children: [
      {
        id: "cer-vta",
        label: "Área tegmental ventral",
        text: "Origem das vias mesolímbica e mesocortical. Seus disparos fásicos acompanham o erro de previsão de recompensa.",
        ev: "est",
      },
      {
        id: "cer-sn",
        label: "Substância negra",
        text: "Origem da via nigroestriatal, essencial para o movimento e o aprendizado de ações. Sua degeneração caracteriza a doença de Parkinson.",
        ev: "est",
      },
      {
        id: "cer-nac",
        label: "Núcleo accumbens",
        text: "Centro do estriado ventral: integra dopamina com sinais do córtex, da amígdala e do hipocampo para transformar pistas em ação.",
        ev: "est",
      },
      {
        id: "cer-pfc",
        label: "Córtex pré-frontal",
        text: "Recebe a via mesocortical. A dopamina modula planejamento, memória de trabalho e controle cognitivo.",
        ev: "est",
      },
      {
        id: "cer-str",
        label: "Estriado dorsal",
        text: "Caudado e putâmen: seleção de ações, aprendizado procedimental e formação de hábitos.",
        ev: "est",
      },
    ],
  },
];
