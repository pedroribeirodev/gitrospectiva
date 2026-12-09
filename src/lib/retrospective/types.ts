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
};
