import type {
  ContributionType,
  ContributionTypeTotal,
  HeatmapLevel,
  HeatmapMonth,
  RawCalendarDay,
  RawProfileData,
  Retrospective,
  WeekdayTotal,
  YearActivity,
} from "./types";

const CONTRIBUTION_TYPES: ContributionType[] = ["commits", "pullRequests", "issues", "reviews"];

/**
 * Constrói a retrospectiva a partir dos dados brutos do GitHub.
 * Função pura: sem I/O, sem relógio e sem aleatoriedade.
 */
export function buildRetrospective(raw: RawProfileData, year: number): Retrospective {
  return {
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
  };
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
    heatmap: buildHeatmap(days, year, busiestDay.contributions),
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

/** Intensidade de um dia em relação ao dia mais intenso do ano, em quatro faixas iguais. */
function levelOf(count: number, largest: number): HeatmapLevel {
  if (count <= 0) return 0;
  return Math.min(HEATMAP_LEVELS, Math.ceil((count / largest) * HEATMAP_LEVELS)) as HeatmapLevel;
}

/** Os doze meses do ano, cada um com seus dias graduados por intensidade. */
function buildHeatmap(days: RawCalendarDay[], year: number, largest: number): HeatmapMonth[] {
  return Array.from({ length: 12 }, (_, index) => {
    const month = index + 1;
    return {
      month,
      firstWeekday: weekdayOf(`${year}-${String(month).padStart(2, "0")}-01`),
      days: days
        .filter((day) => monthOf(day.date) === month)
        .map((day) => ({ date: day.date, contributions: day.count, level: levelOf(day.count, largest) })),
    };
  });
}
