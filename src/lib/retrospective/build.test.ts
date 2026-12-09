import { describe, expect, it } from "vitest";
import { buildRetrospective } from "./build";
import type { RawCalendarDay, RawProfileData } from "./types";

const YEAR = 2026;

/**
 * Calendário completo de 2026 (365 dias), zerado exceto pelos dias informados.
 * 1º de janeiro de 2026 é uma quinta-feira.
 */
function calendar(counts: Record<string, number> = {}): RawCalendarDay[] {
  const days: RawCalendarDay[] = [];
  for (let time = Date.UTC(YEAR, 0, 1); time < Date.UTC(YEAR + 1, 0, 1); time += 86_400_000) {
    const date = new Date(time).toISOString().slice(0, 10);
    days.push({ date, count: counts[date] ?? 0 });
  }
  return days;
}

const rawProfile = (overrides: Partial<RawProfileData> = {}): RawProfileData => ({
  login: "octocat",
  name: "The Octocat",
  avatarUrl: "https://avatars.githubusercontent.com/u/583231",
  totalContributions: 1234,
  contributionCounts: { commits: 0, pullRequests: 0, issues: 0, reviews: 0 },
  calendar: calendar(),
  ...overrides,
});

/** Retrospectiva de um perfil cujo calendário tem só os dias informados. */
const activityOf = (counts: Record<string, number>) => {
  const { activity } = buildRetrospective(rawProfile({ calendar: calendar(counts) }), YEAR);
  if (!activity) throw new Error("esperava um ano com atividade");
  return activity;
};

describe("buildRetrospective", () => {
  it("traz o perfil e o total de contribuições do ano", () => {
    const retrospective = buildRetrospective(rawProfile(), YEAR);

    expect(retrospective).toMatchObject({
      year: 2026,
      profile: {
        login: "octocat",
        displayName: "The Octocat",
        avatarUrl: "https://avatars.githubusercontent.com/u/583231",
      },
      totalContributions: 1234,
    });
  });

  it("usa o login como nome de exibição quando o perfil não tem nome", () => {
    expect(buildRetrospective(rawProfile({ name: null }), YEAR).profile.displayName).toBe("octocat");
    expect(buildRetrospective(rawProfile({ name: "   " }), YEAR).profile.displayName).toBe("octocat");
  });

  it("quebra o total em commits, pull requests, issues e reviews, com a proporção em relação ao maior", () => {
    const retrospective = buildRetrospective(
      rawProfile({ contributionCounts: { commits: 200, pullRequests: 50, issues: 10, reviews: 100 } }),
      YEAR,
    );

    expect(retrospective.contributionsByType).toEqual([
      { type: "commits", count: 200, share: 1 },
      { type: "pullRequests", count: 50, share: 0.25 },
      { type: "issues", count: 10, share: 0.05 },
      { type: "reviews", count: 100, share: 0.5 },
    ]);
  });

  it("conta à parte o que o total tem além dos quatro tipos", () => {
    const counts = { commits: 200, pullRequests: 50, issues: 10, reviews: 100 };

    const withExtras = buildRetrospective(rawProfile({ totalContributions: 400, contributionCounts: counts }), YEAR);
    const exact = buildRetrospective(rawProfile({ totalContributions: 360, contributionCounts: counts }), YEAR);

    expect(withExtras.otherContributions).toBe(40);
    expect(exact.otherContributions).toBe(0);
  });

  it("aponta o dia mais intenso do ano", () => {
    const { busiestDay } = activityOf({ "2026-03-14": 12, "2026-07-02": 40, "2026-11-20": 7 });

    expect(busiestDay).toEqual({ date: "2026-07-02", contributions: 40 });
  });

  it("em caso de empate no dia mais intenso, fica com o primeiro do ano", () => {
    const { busiestDay } = activityOf({ "2026-09-10": 15, "2026-02-03": 15, "2026-05-05": 15, "2026-01-08": 3 });

    expect(busiestDay).toEqual({ date: "2026-02-03", contributions: 15 });
  });

  it("aponta o mês mais intenso somando os dias de cada mês", () => {
    const { busiestMonth } = activityOf({
      "2026-03-02": 10,
      "2026-03-30": 10,
      "2026-08-15": 19, // o dia mais intenso do ano, mas agosto soma menos que março
    });

    expect(busiestMonth).toEqual({ month: 3, contributions: 20 });
  });

  it("conta o maior streak mesmo quando ele cruza a virada de mês", () => {
    const { longestStreak } = activityOf({
      "2026-01-30": 1,
      "2026-01-31": 4,
      "2026-02-01": 2,
      "2026-02-02": 1,
    });

    expect(longestStreak).toEqual({ days: 4, start: "2026-01-30", end: "2026-02-02" });
  });

  it("um dia sem contribuição interrompe o streak, e vale a maior sequência", () => {
    const { longestStreak } = activityOf({
      "2026-04-01": 1,
      "2026-04-02": 1,
      // 3 de abril zerado
      "2026-04-04": 9,
      "2026-04-05": 1,
      "2026-04-06": 1,
      // 7 de abril zerado
      "2026-04-08": 1,
    });

    expect(longestStreak).toEqual({ days: 3, start: "2026-04-04", end: "2026-04-06" });
  });

  it("em caso de empate no maior streak, fica com o primeiro do ano", () => {
    const { longestStreak } = activityOf({ "2026-06-01": 1, "2026-06-02": 1, "2026-10-10": 5, "2026-10-11": 5 });

    expect(longestStreak).toEqual({ days: 2, start: "2026-06-01", end: "2026-06-02" });
  });

  it("aponta o dia da semana favorito e o peso de cada dia, de domingo a sábado", () => {
    const { favoriteWeekday, weekdays } = activityOf({
      "2026-01-06": 5, // terça
      "2026-01-13": 5, // terça
      "2026-01-10": 8, // sábado, o dia mais intenso, mas as terças somam mais
    });

    expect(favoriteWeekday).toEqual({ weekday: 2, contributions: 10 });
    expect(weekdays).toEqual([
      { weekday: 0, contributions: 0, share: 0 },
      { weekday: 1, contributions: 0, share: 0 },
      { weekday: 2, contributions: 10, share: 1 },
      { weekday: 3, contributions: 0, share: 0 },
      { weekday: 4, contributions: 0, share: 0 },
      { weekday: 5, contributions: 0, share: 0 },
      { weekday: 6, contributions: 8, share: 0.8 },
    ]);
  });

  it("monta o heatmap mês a mês, com o dia da semana em que cada mês começa", () => {
    const { heatmap } = activityOf({ "2026-01-01": 1 });

    expect(heatmap.map((month) => month.month)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    expect(heatmap.map((month) => month.days.length)).toEqual([31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]);
    // 1º de janeiro de 2026 cai numa quinta; 1º de fevereiro, num domingo.
    expect(heatmap[0]?.firstWeekday).toBe(4);
    expect(heatmap[1]?.firstWeekday).toBe(0);
    expect(heatmap[0]?.days[0]).toEqual({ date: "2026-01-01", contributions: 1, level: 4 });
  });

  it("gradua a intensidade por quartis dos dias com contribuição, sem deixar um dia atípico achatar o ano", () => {
    const { heatmap } = activityOf({
      "2026-05-01": 0,
      "2026-05-02": 1,
      "2026-05-03": 1,
      "2026-05-04": 2,
      "2026-05-05": 3,
      "2026-05-06": 5,
      "2026-05-07": 8,
      "2026-05-08": 13,
      "2026-05-09": 200, // dia atípico
    });

    const levels = heatmap[4]?.days.slice(0, 9).map((day) => day.level);
    expect(levels).toEqual([0, 1, 1, 2, 2, 3, 3, 4, 4]);
  });

  it("dias com a mesma contagem ficam sempre no mesmo nível", () => {
    const { heatmap } = activityOf({ "2026-05-01": 3, "2026-05-02": 3, "2026-05-03": 3, "2026-05-04": 3, "2026-05-05": 9 });

    const levels = heatmap[4]?.days.slice(0, 5).map((day) => day.level);
    expect(levels).toEqual([4, 4, 4, 4, 4]);
  });

  it("ano sem nenhuma contribuição não tem métricas de atividade", () => {
    expect(buildRetrospective(rawProfile({ totalContributions: 0 }), YEAR).activity).toBeNull();
    expect(buildRetrospective(rawProfile({ totalContributions: 0, calendar: [] }), YEAR).activity).toBeNull();
  });

  it("ignora dias de fora do ano da retrospectiva", () => {
    const raw = rawProfile({
      calendar: [{ date: "2025-12-31", count: 99 }, ...calendar({ "2026-01-01": 2 }), { date: "2027-01-01", count: 99 }],
    });

    const { activity } = buildRetrospective(raw, YEAR);

    expect(activity?.busiestDay).toEqual({ date: "2026-01-01", contributions: 2 });
    expect(activity?.longestStreak.days).toBe(1);
    expect(activity?.heatmap).toHaveLength(12);
  });
});
