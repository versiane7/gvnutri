/**
 * Referências citadas no site. Todas com DOI (link permanente) ou fonte
 * institucional. Agrupadas por tema; os rótulos curtos ("Autor, ano")
 * são os mesmos usados nas seções.
 */
export interface Ref {
  short: string;
  text: string;
  href: string;
}

export const REF_GROUPS: { title: string; refs: Ref[] }[] = [
  {
    title: "Sinal dopaminérgico e recompensa",
    refs: [
      {
        short: "Schultz, Dayan & Montague, 1997",
        text: "Schultz W, Dayan P, Montague PR. A neural substrate of prediction and reward. Science. 1997;275(5306):1593–1599.",
        href: "https://doi.org/10.1126/science.275.5306.1593",
      },
      {
        short: "Fiorillo, Tobler & Schultz, 2003",
        text: "Fiorillo CD, Tobler PN, Schultz W. Discrete coding of reward probability and uncertainty by dopamine neurons. Science. 2003;299(5614):1898–1902.",
        href: "https://doi.org/10.1126/science.1077349",
      },
      {
        short: "Bromberg-Martin, Matsumoto & Hikosaka, 2010",
        text: "Bromberg-Martin ES, Matsumoto M, Hikosaka O. Dopamine in motivational control: rewarding, aversive, and alerting. Neuron. 2010;68(5):815–834.",
        href: "https://doi.org/10.1016/j.neuron.2010.11.022",
      },
      {
        short: "Wise, 2004",
        text: "Wise RA. Dopamine, learning and motivation. Nature Reviews Neuroscience. 2004;5(6):483–494.",
        href: "https://doi.org/10.1038/nrn1406",
      },
      {
        short: "Bunzeck & Düzel, 2006",
        text: "Bunzeck N, Düzel E. Absolute coding of stimulus novelty in the human substantia nigra/VTA. Neuron. 2006;51(3):369–379.",
        href: "https://doi.org/10.1016/j.neuron.2006.06.021",
      },
    ],
  },
  {
    title: "Motivação, esforço e prazer",
    refs: [
      {
        short: "Berridge & Robinson, 1998",
        text: "Berridge KC, Robinson TE. What is the role of dopamine in reward: hedonic impact, reward learning, or incentive salience? Brain Research Reviews. 1998;28(3):309–369.",
        href: "https://doi.org/10.1016/S0165-0173(98)00019-8",
      },
      {
        short: "Berridge & Kringelbach, 2015",
        text: "Berridge KC, Kringelbach ML. Pleasure systems in the brain. Neuron. 2015;86(3):646–664.",
        href: "https://doi.org/10.1016/j.neuron.2015.02.018",
      },
      {
        short: "Salamone & Correa, 2012",
        text: "Salamone JD, Correa M. The mysterious motivational functions of mesolimbic dopamine. Neuron. 2012;76(3):470–485.",
        href: "https://doi.org/10.1016/j.neuron.2012.10.021",
      },
      {
        short: "Hamid et al., 2016",
        text: "Hamid AA, Pettibone JR, Mabrouk OS, et al. Mesolimbic dopamine signals the value of work. Nature Neuroscience. 2016;19(1):117–126.",
        href: "https://doi.org/10.1038/nn.4173",
      },
      {
        short: "Howe et al., 2013",
        text: "Howe MW, Tierney PL, Sandberg SG, Phillips PEM, Graybiel AM. Prolonged dopamine signalling in striatum signals proximity and value of distant rewards. Nature. 2013;500(7464):575–579.",
        href: "https://doi.org/10.1038/nature12475",
      },
      {
        short: "Kable & Glimcher, 2007",
        text: "Kable JW, Glimcher PW. The neural correlates of subjective value during intertemporal choice. Nature Neuroscience. 2007;10(12):1625–1633.",
        href: "https://doi.org/10.1038/nn2007",
      },
    ],
  },
  {
    title: "Anatomia, transmissão e cognição",
    refs: [
      {
        short: "Björklund & Dunnett, 2007",
        text: "Björklund A, Dunnett SB. Dopamine neuron systems in the brain: an update. Trends in Neurosciences. 2007;30(5):194–202.",
        href: "https://doi.org/10.1016/j.tins.2007.03.006",
      },
      {
        short: "Sulzer, Cragg & Rice, 2016",
        text: "Sulzer D, Cragg SJ, Rice ME. Striatal dopamine neurotransmission: regulation of release and uptake. Basal Ganglia. 2016;6(3):123–148.",
        href: "https://doi.org/10.1016/j.baga.2016.02.001",
      },
      {
        short: "Cools & D'Esposito, 2011",
        text: "Cools R, D'Esposito M. Inverted-U–shaped dopamine actions on human working memory and cognitive control. Biological Psychiatry. 2011;69(12):e113–e125.",
        href: "https://doi.org/10.1016/j.biopsych.2011.03.028",
      },
      {
        short: "Graybiel, 2008",
        text: "Graybiel AM. Habits, rituals, and the evaluative brain. Annual Review of Neuroscience. 2008;31:359–387.",
        href: "https://doi.org/10.1146/annurev.neuro.29.051605.112851",
      },
    ],
  },
  {
    title: "Estímulos do cotidiano e comportamento",
    refs: [
      {
        short: "Koepp et al., 1998",
        text: "Koepp MJ, Gunn RN, Lawrence AD, et al. Evidence for striatal dopamine release during a video game. Nature. 1998;393(6682):266–268.",
        href: "https://doi.org/10.1038/30498",
      },
      {
        short: "Lindström et al., 2021",
        text: "Lindström B, Bellander M, Schultner DT, Chang A, Tobler PN, Amodio DM. A computational reward learning account of social media engagement. Nature Communications. 2021;12:1311.",
        href: "https://doi.org/10.1038/s41467-020-19607-x",
      },
      {
        short: "Meshi, Tamir & Heekeren, 2015",
        text: "Meshi D, Tamir DI, Heekeren HR. The emerging neuroscience of social media. Trends in Cognitive Sciences. 2015;19(12):771–782.",
        href: "https://doi.org/10.1016/j.tics.2015.09.004",
      },
      {
        short: "Small et al., 2003",
        text: "Small DM, Jones-Gotman M, Dagher A. Feeding-induced dopamine release in dorsal striatum correlates with meal pleasantness ratings in healthy human volunteers. NeuroImage. 2003;19(4):1709–1715.",
        href: "https://doi.org/10.1016/S1053-8119(03)00253-2",
      },
      {
        short: "Hall et al., 2019",
        text: "Hall KD, Ayuketah A, Brychta R, et al. Ultra-processed diets cause excess calorie intake and weight gain: an inpatient randomized controlled trial of ad libitum food intake. Cell Metabolism. 2019;30(1):67–77.e3.",
        href: "https://doi.org/10.1016/j.cmet.2019.05.008",
      },
      {
        short: "Volkow, Wise & Baler, 2017",
        text: "Volkow ND, Wise RA, Baler R. The dopamine motive system: implications for drug and food addiction. Nature Reviews Neuroscience. 2017;18(12):741–752.",
        href: "https://doi.org/10.1038/nrn.2017.130",
      },
      {
        short: "Greenwood et al., 2011",
        text: "Greenwood BN, Foley TE, Le TV, et al. Long-term voluntary wheel running is rewarding and produces plasticity in the mesolimbic reward pathway. Behavioural Brain Research. 2011;217(2):354–362.",
        href: "https://doi.org/10.1016/j.bbr.2010.11.005",
      },
    ],
  },
  {
    title: "Sono, hábitos e mudança de comportamento",
    refs: [
      {
        short: "Volkow et al., 2012",
        text: "Volkow ND, Tomasi D, Wang GJ, et al. Evidence that sleep deprivation downregulates dopamine D2R in ventral striatum in the human brain. Journal of Neuroscience. 2012;32(19):6711–6717.",
        href: "https://doi.org/10.1523/JNEUROSCI.0045-12.2012",
      },
      {
        short: "Lally et al., 2010",
        text: "Lally P, van Jaarsveld CHM, Potts HWW, Wardle J. How are habits formed: modelling habit formation in the real world. European Journal of Social Psychology. 2010;40(6):998–1009.",
        href: "https://doi.org/10.1002/ejsp.674",
      },
      {
        short: "Gollwitzer, 1999",
        text: "Gollwitzer PM. Implementation intentions: strong effects of simple plans. American Psychologist. 1999;54(7):493–503.",
        href: "https://doi.org/10.1037/0003-066X.54.7.493",
      },
      {
        short: "OMS, 2020",
        text: "Organização Mundial da Saúde. WHO guidelines on physical activity and sedentary behaviour. Genebra: OMS; 2020.",
        href: "https://www.who.int/publications/i/item/9789240015128",
      },
      {
        short: "Ferster & Skinner, 1957",
        text: "Ferster CB, Skinner BF. Schedules of Reinforcement. New York: Appleton-Century-Crofts; 1957.",
        href: "https://doi.org/10.1037/10627-000",
      },
    ],
  },
];
