import type { Evidence } from "@/data/brain";

export type SceneId = "social" | "food" | "exercise" | "games" | "goals" | "people";

export interface Scene {
  id: SceneId;
  title: string;
  kicker: string;
  short: string;
  loop: { cue: string; expect: string; action: string; result: string; learn: string };
  note: string;
  ev: Evidence;
  sources: string[];
  tip: string;
}

export const SCENES: Scene[] = [
  {
    id: "social",
    title: "Redes sociais",
    kicker: "Novidade · expectativa · aprovação",
    short:
      "Notificações chegam em momentos imprevisíveis e trazem sinais de aprovação social. Recompensas incertas são especialmente eficientes para manter um comportamento.",
    loop: {
      cue: "Vibração, ícone vermelho, tédio, um minuto de espera.",
      expect: "“Pode ter algo novo” — uma mensagem, uma curtida, uma notícia.",
      action: "Desbloquear a tela e rolar o feed.",
      result: "Às vezes algo relevante; muitas vezes, nada de especial.",
      learn: "A imprevisibilidade mantém o valor da checagem alto, e o gesto tende a se automatizar.",
    },
    note: "Usar muito não é o mesmo que estar viciado. A pesquisa ainda discute quando o uso se torna problemático e quais critérios usar.",
    ev: "est",
    sources: ["Lindström et al., 2021", "Meshi, Tamir & Heekeren, 2015", "Fiorillo, Tobler & Schultz, 2003"],
    tip: "Desative notificações não essenciais e agrupe checagens em horários definidos.",
  },
  {
    id: "food",
    title: "Alimentação",
    kicker: "Pistas · sabor · aprendizado",
    short:
      "Cheiro, imagem, embalagem e horário viram pistas que antecipam o sabor. Combinações de açúcar, gordura e sal costumam ganhar forte valor de incentivo.",
    loop: {
      cue: "O cheiro da padaria, a foto no aplicativo, o fim da tarde.",
      expect: "O cérebro antecipa o sabor e a saciedade que já conhece.",
      action: "Pedir, comprar, servir-se de novo.",
      result: "Prazer ao comer — mediado também por opioides e outros sistemas.",
      learn: "A associação entre pista e alimento se fortalece a cada repetição.",
    },
    note: "Comer libera dopamina no estriado, e isso é normal: é parte de como aprendemos o que nos nutre. O conceito de “vício em comida” ainda é debatido.",
    ev: "est",
    sources: ["Small et al., 2003", "Volkow, Wise & Baler, 2017"],
    tip: "Mude o ambiente: deixe à vista o que você quer comer com mais frequência.",
  },
  {
    id: "exercise",
    title: "Exercício físico",
    kicker: "Movimento · esforço · recompensa",
    short:
      "A dopamina participa do controle do movimento pela via nigroestriatal e da motivação para começar. Em animais, a atividade voluntária tem propriedades de recompensa.",
    loop: {
      cue: "Tênis à porta, um horário fixo, um parceiro de treino.",
      expect: "Sensação de energia, progresso, bem-estar.",
      action: "Começar — muitas vezes a parte mais difícil.",
      result: "Melhora do humor e do sono, sensação de competência.",
      learn: "Com regularidade, o início exige menos negociação interna.",
    },
    note: "O bem-estar depois do exercício envolve vários sistemas, incluindo endocanabinoides. Os mecanismos em humanos ainda são estudados.",
    ev: "hip",
    sources: ["Greenwood et al., 2011"],
    tip: "Reduza o atrito para começar: roupa separada, trajeto curto, meta mínima de dez minutos.",
  },
  {
    id: "games",
    title: "Jogos",
    kicker: "Metas · feedback · recompensa variável",
    short:
      "Objetivos claros, retorno imediato, progressão visível e recompensas variáveis. Um estudo com PET registrou liberação de dopamina no estriado durante um videogame.",
    loop: {
      cue: "Uma missão diária, um baú, a próxima fase.",
      expect: "“Mais uma partida e eu subo de nível.”",
      action: "Jogar, repetir, ajustar a estratégia.",
      result: "Pontos, itens, vitórias — ou quase-vitórias.",
      learn: "O jogo ensina rapidamente o que dá resultado — por isso é envolvente.",
    },
    note: "Jogar também treina atenção e coordenação. O transtorno de jogo (CID-11) é definido pelo prejuízo em outras áreas da vida, não pelo tempo de jogo em si.",
    ev: "est",
    sources: ["Koepp et al., 1998"],
    tip: "Defina o ponto de parada antes de começar — o fim de uma partida, não um horário vago.",
  },
  {
    id: "goals",
    title: "Conquista de objetivos",
    kicker: "Expectativa · progresso · persistência",
    short:
      "Metas próximas e visíveis tornam o progresso perceptível. Em estudos com animais, a dopamina no estriado aumenta conforme a recompensa se aproxima.",
    loop: {
      cue: "Uma meta clara e uma etapa concluída à vista.",
      expect: "A próxima etapa parece alcançável.",
      action: "Trabalhar na tarefa seguinte.",
      result: "Progresso mensurável, mesmo que pequeno.",
      learn: "O esforço passa a ser associado ao avanço — e a persistência aumenta.",
    },
    note: "Em ratos, sinais dopaminérgicos crescem gradualmente à medida que o animal se aproxima de uma recompensa distante. A transposição para metas humanas é uma interpretação plausível, não uma prova.",
    ev: "hip",
    sources: ["Howe et al., 2013", "Hamid et al., 2016"],
    tip: "Divida a meta em marcos visíveis e registre cada um concluído.",
  },
  {
    id: "people",
    title: "Interações sociais",
    kicker: "Reconhecimento · pertencimento · cooperação",
    short:
      "Aprovação, reconhecimento, cooperação e pertencimento recrutam o estriado ventral, de modo semelhante a outras recompensas. Somos uma espécie que aprende pelo retorno dos outros.",
    loop: {
      cue: "Uma conversa, um encontro, uma mensagem de alguém próximo.",
      expect: "Conexão, acolhimento, reconhecimento.",
      action: "Aproximar-se, compartilhar, ajudar.",
      result: "Sensação de pertencimento e de ser visto.",
      learn: "Relações que nutrem passam a ser procuradas com mais frequência.",
    },
    note: "Recompensas sociais envolvem muitos sistemas além da dopamina, como a ocitocina e os opioides endógenos.",
    ev: "est",
    sources: ["Meshi, Tamir & Heekeren, 2015"],
    tip: "Troque parte do tempo de tela por contato real: uma ligação, um café, uma caminhada.",
  },
];
