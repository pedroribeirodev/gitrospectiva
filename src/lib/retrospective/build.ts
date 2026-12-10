import type {
  ContributionType,
  ContributionTypeTotal,
  HeatmapLevel,
  HeatmapMonth,
  RawCalendarDay,
  RawProfileData,
  RawRepositoryContribution,
  Reach,
  Retrospective,
  TopLanguage,
  TopRepository,
  WeekdayTotal,
  YearActivity,
} from "./types";
import { buildCommitHours } from "./commitHours";
import { choosePersona } from "./persona";
import { buildVibecodeIndex } from "./vibecode";

const CONTRIBUTION_TYPES: ContributionType[] = ["commits", "pullRequests", "issues", "reviews"];

/**
 * Constrói a retrospectiva a partir dos dados brutos do GitHub.
 * Função pura: sem I/O, sem relógio e sem aleatoriedade.
 */
export function buildRetrospective(raw: RawProfileData, year: number): Retrospective {
  const metrics = {
    year,
    profile: {
      login: raw.login,
      displayName: raw.name?.trim() || raw.login,
      avatarUrl: raw.avatarUrl,
    },
    totalContributions: raw.totalContributions,
    contributionsByType: buildContributionsByType(raw.contributionCounts),
    otherContributions: Math.max(
      0,
      raw.totalContributions - CONTRIBUTION_TYPES.reduce((sum, type) => sum + raw.contributionCounts[type], 0),
    ),
    activity: buildActivity(raw.calendar, year),
    commitHours: buildCommitHours(raw.sampledRepositories),
    topRepositories: buildTopRepositories(raw.repositoryContributions),
    topLanguages: buildTopLanguages(raw.repositoryContributions),
    reach: buildReach(raw),
    vibecode: buildVibecodeIndex(raw.sampledRepositories, raw.login),
  };
  return { ...metrics, persona: choosePersona(metrics) };
}

/** Estrelas e seguidores do perfil; `null` quando não há nem umas nem outros. */
function buildReach(raw: RawProfileData): Reach | null {
  const stars = raw.ownedRepositories.reduce((sum, repository) => sum + repository.stars, 0);
  return stars > 0 || raw.followers > 0 ? { stars, followers: raw.followers } : null;
}

const TOP_REPOSITORIES_LIMIT = 3;
const TOP_LANGUAGES_LIMIT = 5;

/** Ordena do maior para o menor valor; no empate, por ordem alfabética do nome. */
function rank<T>(items: T[], valueOf: (item: T) => number, nameOf: (item: T) => string): T[] {
  return [...items].sort((a, b) => valueOf(b) - valueOf(a) || nameOf(a).localeCompare(nameOf(b)));
}

/** Os repositórios com mais contribuições no ano, somando todos os tipos de contribuição. */
function buildTopRepositories(contributions: RawRepositoryContribution[]): TopRepository[] {
  const totals = new Map<string, number>();
  for (const { nameWithOwner, contributions: count } of contributions) {
    totals.set(nameWithOwner, (totals.get(nameWithOwner) ?? 0) + count);
  }
  const top = rank(
    [...totals].filter(([, total]) => total > 0),
    ([, total]) => total,
    ([nameWithOwner]) => nameWithOwner,
  ).slice(0, TOP_REPOSITORIES_LIMIT);
  const largest = top[0]?.[1] ?? 0;

  return top.map(([nameWithOwner, total]) => {
    const separator = nameWithOwner.indexOf("/");
    return {
      nameWithOwner,
      owner: nameWithOwner.slice(0, separator),
      name: nameWithOwner.slice(separator + 1),
      contributions: total,
      share: shareOf(total, largest),
    };
  });
}

/** Tipos de contribuição que significam escrever código no repositório. Revisar e abrir issues não contam. */
const CODE_CONTRIBUTION_TYPES: ReadonlySet<ContributionType> = new Set(["commits", "pullRequests"]);

/**
 * As linguagens mais usadas no ano. Cada repositório pesa pelos commits e pull
 * requests que recebeu e reparte esse peso entre as suas linguagens conforme o
 * volume de código. Assim, poucas contribuições em um repositório enorme não
 * dominam o ano.
 */
function buildTopLanguages(contributions: RawRepositoryContribution[]): TopLanguage[] {
  const weights = new Map<string, { color: string | null; weight: number }>();
  for (const { type, contributions: count, languages } of contributions) {
    const repositorySize = languages.reduce((sum, language) => sum + language.size, 0);
    if (!CODE_CONTRIBUTION_TYPES.has(type) || count <= 0 || repositorySize <= 0) continue;
    for (const { name, color, size } of languages) {
      const entry = weights.get(name) ?? { color, weight: 0 };
      entry.color ??= color;
      entry.weight += (count * size) / repositorySize;
      weights.set(name, entry);
    }
  }

  const ranked = rank(
    [...weights].filter(([, { weight }]) => weight > 0),
    ([, { weight }]) => weight,
    ([name]) => name,
  );
  const total = ranked.reduce((sum, [, { weight }]) => sum + weight, 0);
  const largest = ranked[0]?.[1].weight ?? 0;

  return ranked.slice(0, TOP_LANGUAGES_LIMIT).map(([name, { color, weight }]) => ({
    name,
    color,
    fraction: weight / total,
    share: shareOf(weight, largest),
  }));
}

/** Proporção de `value` em relação ao maior valor da lista; 0 quando a lista é toda zerada. */
function shareOf(value: number, largest: number): number {
  return largest > 0 ? value / largest : 0;
}

function buildContributionsByType(counts: RawProfileData["contributionCounts"]): ContributionTypeTotal[] {
  const largest = Math.max(...CONTRIBUTION_TYPES.map((type) => counts[type]));
  return CONTRIBUTION_TYPES.map((type) => ({ type, count: counts[type], share: shareOf(counts[type], largest) }));
}

/** Deriva do calendário diário as métricas do ano; `null` quando não houve contribuição. */
function buildActivity(calendar: RawCalendarDay[], year: number): YearActivity | null {
  const days = calendar
    .filter((day) => day.date.startsWith(`${year}-`))
    .sort((a, b) => a.date.localeCompare(b.date));
  const first = days.find((day) => day.count > 0);
  if (!first) return null;

  const weekdays = buildWeekdays(days);
  const favorite = weekdays[indexOfLargest(weekdays.map((weekday) => weekday.contributions))]!;

  const busiestDay = findBusiestDay(days, first);

  return {
    heatmap: buildHeatmap(days, year),
    busiestMonth: findBusiestMonth(days),
    busiestDay,
    longestStreak: findLongestStreak(days, first),
    weekdays,
    favoriteWeekday: { weekday: favorite.weekday, contributions: favorite.contributions },
  };
}

/** O dia com mais contribuições; no empate, o primeiro do ano. */
function findBusiestDay(days: RawCalendarDay[], first: RawCalendarDay): YearActivity["busiestDay"] {
  const busiest = days.reduce((best, day) => (day.count > best.count ? day : best), first);
  return { date: busiest.date, contributions: busiest.count };
}

/** Mês de uma data AAAA-MM-DD: 1 é janeiro, 12 é dezembro. */
function monthOf(date: string): number {
  return Number(date.slice(5, 7));
}

/** Posição do maior valor da lista; no empate, a primeira. */
function indexOfLargest(values: number[]): number {
  return values.reduce((best, value, index) => (value > (values[best] ?? 0) ? index : best), 0);
}

/** O mês com mais contribuições somadas; no empate, o primeiro do ano. */
function findBusiestMonth(days: RawCalendarDay[]): YearActivity["busiestMonth"] {
  const totals = Array.from({ length: 12 }, () => 0);
  for (const day of days) totals[monthOf(day.date) - 1]! += day.count;
  const index = indexOfLargest(totals);
  return { month: index + 1, contributions: totals[index] ?? 0 };
}

const DAY_MS = 86_400_000;

/** Instante (UTC) do início de uma data AAAA-MM-DD. Só serve para comparar e classificar dias. */
function timeOf(date: string): number {
  return Date.parse(`${date}T00:00:00Z`);
}

/** A maior sequência de dias seguidos com contribuição; no empate, a primeira do ano. */
function findLongestStreak(days: RawCalendarDay[], first: RawCalendarDay): YearActivity["longestStreak"] {
  let longest = { days: 1, start: first.date, end: first.date };
  let start = first.date;
  let length = 0;
  let previous = "";

  for (const day of days) {
    if (day.count === 0) continue;
    const isNextDay = length > 0 && timeOf(day.date) - timeOf(previous) === DAY_MS;
    if (!isNextDay) start = day.date;
    length = isNextDay ? length + 1 : 1;
    previous = day.date;
    if (length > longest.days) longest = { days: length, start, end: day.date };
  }
  return longest;
}

/** Dia da semana de uma data AAAA-MM-DD: 0 é domingo, 6 é sábado. */
function weekdayOf(date: string): number {
  return new Date(timeOf(date)).getUTCDay();
}

/** Contribuições somadas por dia da semana, de domingo a sábado. */
function buildWeekdays(days: RawCalendarDay[]): WeekdayTotal[] {
  const totals = Array.from({ length: 7 }, () => 0);
  for (const day of days) totals[weekdayOf(day.date)]! += day.count;
  const largest = Math.max(...totals);
  return totals.map((contributions, weekday) => ({ weekday, contributions, share: shareOf(contributions, largest) }));
}

const HEATMAP_LEVELS = 4;

/**
 * Nível de cada contagem diária, por quartis dos dias com contribuição: o
 * quarto mais fraco dos dias ativos fica no nível 1 e o mais forte, no 4.
 * Assim um único dia atípico não empurra o resto do ano para o tom mais apagado.
 * Dias com a mesma contagem ficam sempre no mesmo nível.
 */
function buildLevels(days: RawCalendarDay[]): Map<number, HeatmapLevel> {
  const activeCounts = days
    .map((day) => day.count)
    .filter((count) => count > 0)
    .sort((a, b) => a - b);
  const levels = new Map<number, HeatmapLevel>();
  // Em ordem crescente, a última posição de cada contagem diz quantos dias ativos não a superam.
  activeCounts.forEach((count, index) => {
    const daysUpToCount = index + 1;
    levels.set(count, Math.ceil((daysUpToCount / activeCounts.length) * HEATMAP_LEVELS) as HeatmapLevel);
  });
  return levels;
}

/** Os doze meses do ano, cada um com seus dias graduados por intensidade. */
function buildHeatmap(days: RawCalendarDay[], year: number): HeatmapMonth[] {
  const levels = buildLevels(days);
  return Array.from({ length: 12 }, (_, index) => {
    const month = index + 1;
    return {
      month,
      firstWeekday: weekdayOf(`${year}-${String(month).padStart(2, "0")}-01`),
      days: days
        .filter((day) => monthOf(day.date) === month)
        .map((day) => ({ date: day.date, contributions: day.count, level: levels.get(day.count) ?? 0 })),
    };
  });
}
