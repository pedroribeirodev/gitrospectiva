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
};
