/** Os quatro tipos de contribuição que o GitHub conta separadamente. */
export type ContributionType = "commits" | "pullRequests" | "issues" | "reviews";

/** Contribuições de um dia do calendário. `date` no formato AAAA-MM-DD. */
export type RawCalendarDay = { date: string; count: number };

/** Dados brutos de um perfil em um ano, como o cliente do GitHub os devolve. */
export type RawProfileData = {
  login: string;
  name: string | null;
  avatarUrl: string;
  totalContributions: number;
  contributionCounts: Record<ContributionType, number>;
  /** Calendário diário do ano. O construtor ordena e descarta dias de outros anos. */
  calendar: RawCalendarDay[];
  /**
   * Contribuições do ano por repositório público. O mesmo repositório pode
   * aparecer mais de uma vez (commits, pull requests, issues e reviews vêm em
   * listas separadas); o construtor soma.
   */
  repositoryContributions: RawRepositoryContribution[];
  /** Repositórios públicos próprios, sem forks. Em perfis muito grandes, só os mais estrelados. */
  ownedRepositories: { stars: number }[];
  followers: number;
  /**
   * Amostra de commits do autor no ano, um item por repositório público
   * amostrado (os de mais commits). Vazio quando não há repositório público com
   * commits; `null` quando a amostra não pôde ser lida (a API falhou só nela).
   */
  sampledRepositories: RawSampledRepository[] | null;
};

/** Commit da amostra. */
export type RawSampledCommit = {
  message: string;
  /** Data de autoria em ISO 8601. A API a devolve sempre em UTC, sem o fuso do autor. */
  authoredAt: string;
  /**
   * Data de commit em ISO 8601 com o fuso de quem commitou, quando foi o
   * próprio autor: é a única pista do fuso dele que a API preserva. `null`
   * quando quem commitou foi outra pessoa ou o GitHub (merge e edição pelo site).
   */
  committedAtByAuthor: string | null;
};

/** Repositório amostrado: os nomes dos arquivos e pastas da raiz e os commits do autor no ano. */
export type RawSampledRepository = {
  nameWithOwner: string;
  rootEntries: string[];
  commits: RawSampledCommit[];
};

/** Linguagem de um repositório. `size` é o volume de código em bytes; `color` é a cor que o GitHub dá à linguagem. */
export type RawRepositoryLanguage = { name: string; color: string | null; size: number };

/** Contribuições de um tipo em um repositório. `nameWithOwner` no formato dono/nome. */
export type RawRepositoryContribution = {
  nameWithOwner: string;
  type: ContributionType;
  contributions: number;
  languages: RawRepositoryLanguage[];
};

/** Quanto um item representa do maior item da mesma lista, de 0 a 1. Serve para desenhar barras. */
type Share = number;

export type ContributionTypeTotal = { type: ContributionType; count: number; share: Share };

/** Intensidade de um dia no heatmap: 0 é sem contribuição; 1 a 4 são os quartis dos dias com contribuição. */
export type HeatmapLevel = 0 | 1 | 2 | 3 | 4;

export type HeatmapDay = { date: string; contributions: number; level: HeatmapLevel };

export type HeatmapMonth = {
  /** 1 é janeiro, 12 é dezembro. */
  month: number;
  /** Dia da semana em que o mês começa: 0 é domingo, 6 é sábado. */
  firstWeekday: number;
  days: HeatmapDay[];
};

export type WeekdayTotal = {
  /** 0 é domingo, 6 é sábado. */
  weekday: number;
  contributions: number;
  share: Share;
};

/** Tudo o que se deriva do calendário diário de um ano com contribuições. */
export type YearActivity = {
  heatmap: HeatmapMonth[];
  busiestMonth: { month: number; contributions: number };
  busiestDay: { date: string; contributions: number };
  /** Maior sequência de dias seguidos com contribuição. `start` e `end` são datas AAAA-MM-DD. */
  longestStreak: { days: number; start: string; end: string };
  /** Os sete dias da semana, de domingo a sábado. */
  weekdays: WeekdayTotal[];
  favoriteWeekday: { weekday: number; contributions: number };
};

export type HourTotal = {
  /** Hora do dia, de 0 a 23, no horário local do autor. */
  hour: number;
  commits: number;
  share: Share;
};

/** Em que horas do dia o perfil commita, pelos commits da amostra com fuso conhecido do autor. */
export type CommitHours = {
  /** As 24 horas do dia, de 0 a 23. */
  hours: HourTotal[];
  /** A hora com mais commits; no empate, a mais cedo. */
  favoriteHour: { hour: number; commits: number };
  /** Commits que entraram na conta: os da amostra com fuso conhecido do autor. */
  commits: number;
};

export type TopRepository = {
  /** dono/nome, único entre os repositórios. */
  nameWithOwner: string;
  owner: string;
  name: string;
  contributions: number;
  share: Share;
};

export type TopLanguage = {
  name: string;
  /** Cor da linguagem no GitHub (hex), quando há. */
  color: string | null;
  /** Fatia da linguagem no ano, de 0 a 1, entre todas as linguagens recebidas (inclusive as que ficaram fora da lista). */
  fraction: number;
  share: Share;
};

/** Alcance do perfil: estrelas somadas dos repositórios próprios e número de seguidores. */
export type Reach = { stars: number; followers: number };

/** Ferramenta de IA que apareceu como coautora em commits da amostra. */
export type AiTool = {
  name: string;
  /** Commits da amostra em que a ferramenta é coautora. */
  commits: number;
  share: Share;
};

/**
 * Leitura do índice medido:
 * - `handmade`: nenhum sinal de IA (nem coautoria, nem arquivo de instrução);
 * - `undercover`: nenhuma coautoria, mas há arquivos de instrução para agentes nos repositórios do perfil;
 * - `pair`: alguma coautoria, até o limiar de vibe coder;
 * - `vibe`: coautoria acima do limiar.
 */
export type VibecodeLevel = "handmade" | "undercover" | "pair" | "vibe";

/** A palavra mais repetida nos títulos dos commits amostrados, em minúsculas, e em quantos commits ela aparece. */
export type TopCommitWord = { word: string; commits: number };

/** O que a amostra de commits públicos diz sobre o uso de IA. */
export type VibecodeIndex =
  | {
      /** Sem amostra que sustente um número: sem dados, nunca zero. */
      kind: "no_data";
      /** `insufficient_sample`: poucos commits públicos. `sample_unavailable`: a amostra não pôde ser lida. */
      reason: "insufficient_sample" | "sample_unavailable";
      sampledCommits: number;
    }
  | {
      kind: "measured";
      level: VibecodeLevel;
      /** Proporção dos commits amostrados com coautoria de IA, de 0 a 1. */
      fraction: number;
      aiCommits: number;
      sampledCommits: number;
      /** Repositórios de onde veio ao menos um commit da amostra. */
      sampledRepositories: number;
      /** Até três ferramentas, da com mais commits para a com menos. Um commit pode ter mais de uma. */
      tools: AiTool[];
      /** Ferramentas detectadas que ficaram fora da lista. */
      otherTools: number;
      /**
       * Até três arquivos de instrução para agentes, em ordem alfabética e sem
       * repetição, vistos na raiz dos repositórios amostrados que são do próprio perfil.
       */
      agentInstructionFiles: string[];
      /** Arquivos de instrução encontrados que ficaram fora da lista. */
      otherAgentInstructionFiles: number;
      /**
       * O "hit do ano": a palavra que aparece no título de mais commits da amostra.
       * `null` quando nenhuma se repete o bastante para ser hábito.
       */
      topCommitWord: TopCommitWord | null;
    };

/**
 * As personas de dev. Nome, frase, cor e visual de cada uma ficam no catálogo
 * (`@/content/personas`); aqui é só a identidade, que a escolha devolve.
 */
export type PersonaId =
  | "airplane"
  | "vibeCoder"
  | "artisan"
  | "owl"
  | "streakRunner"
  | "weekendWarrior"
  | "reviewer"
  | "polyglot";

/** As personas de hábito: as únicas que podem vencer só pela maior pontuação, sem sinal forte. */
export type HabitPersonaId = Exclude<PersonaId, "airplane" | "vibeCoder" | "artisan">;

/**
 * De onde veio a persona: `strong` quando o sinal dela passou do limiar;
 * `leaning` quando nenhum sinal foi forte e ela venceu só pela maior pontuação.
 * O catálogo tem uma frase para cada caso, para não afirmar um hábito que o perfil não tem.
 */
export type PersonaStrength = "strong" | "leaning";

/** A retrospectiva pronta para apresentação. Os stories e o card só leem isto. */
export type Retrospective = {
  year: number;
  profile: {
    login: string;
    displayName: string;
    avatarUrl: string;
  };
  totalContributions: number;
  /** Sempre os quatro tipos, na ordem commits, pull requests, issues e reviews. */
  contributionsByType: ContributionTypeTotal[];
  /** O que o total tem além dos quatro tipos: repositórios criados e contribuições privadas. */
  otherContributions: number;
  /** `null` quando o calendário do ano não tem nenhuma contribuição. */
  activity: YearActivity | null;
  /** `null` quando a amostra não tem commits suficientes com fuso conhecido do autor. */
  commitHours: CommitHours | null;
  /** Até três repositórios, do que mais recebeu contribuições para o que menos recebeu. Vazio quando não há nenhum. */
  topRepositories: TopRepository[];
  /**
   * Até cinco linguagens, da mais para a menos usada. Cada repositório pesa
   * pelos commits e pull requests do ano e distribui esse peso entre as suas
   * linguagens conforme o volume de código. Vazio quando nenhuma foi detectada.
   */
  topLanguages: TopLanguage[];
  /** `null` quando o perfil não tem estrelas nem seguidores. */
  reach: Reach | null;
  vibecode: VibecodeIndex;
  /** A persona do perfil, escolhida a partir de todo o resto. O mesmo perfil recebe sempre a mesma. */
  persona: PersonaId;
  personaStrength: PersonaStrength;
};
