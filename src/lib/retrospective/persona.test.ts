import { describe, expect, it } from "vitest";
import { buildRetrospective } from "./build";
import type { RawCalendarDay, RawProfileData, RawRepositoryContribution, RawSampledRepository } from "./types";

const YEAR = 2026;
const DAY_MS = 86_400_000;

/** Data AAAA-MM-DD do dia do ano na posição informada, a partir de 0. 1º de janeiro de 2026 é uma quinta-feira. */
const dateAt = (dayOfYear: number): string => new Date(Date.UTC(YEAR, 0, 1) + dayOfYear * DAY_MS).toISOString().slice(0, 10);

/** Calendário completo de 2026; `countOf` recebe a posição do dia no ano e o dia da semana (0 é domingo). */
function calendar(countOf: (dayOfYear: number, weekday: number) => number): RawCalendarDay[] {
  return Array.from({ length: 365 }, (_, dayOfYear) => ({
    date: dateAt(dayOfYear),
    count: countOf(dayOfYear, (4 + dayOfYear) % 7),
  }));
}

const isWeekend = (weekday: number): boolean => weekday === 0 || weekday === 6;

/**
 * Ano comum, sem nenhum sinal forte: duas contribuições toda segunda, quarta e
 * sexta. Maior streak de 1 dia e nada no fim de semana.
 */
const ordinaryYear = calendar((_, weekday) => (weekday === 1 || weekday === 3 || weekday === 5 ? 2 : 0));

/** Como o ano comum, mas com `days` dias seguidos de contribuição a partir de 2 de março (uma segunda-feira). */
const withStreak = (days: number): RawCalendarDay[] =>
  calendar((dayOfYear, weekday) => {
    const inStreak = dayOfYear >= 60 && dayOfYear < 60 + days;
    // O streak não pode inflar o fim de semana: fora dos dias úteis ele vale o mínimo.
    if (inStreak) return isWeekend(weekday) ? 1 : 2;
    return weekday === 3 ? 2 : 0;
  });

/** Ano com `weekendCount` contribuições em cada sábado e `weekdayCount` em cada quarta-feira (52 de cada em 2026). */
const withWeekendShare = (weekendCount: number, weekdayCount: number): RawCalendarDay[] =>
  calendar((_, weekday) => {
    if (weekday === 6) return weekendCount;
    if (weekday === 3) return weekdayCount;
    return 0;
  });

/** Commit escrito às 23h30 (madrugada da Coruja) ou às 10h, no fuso de Brasília. */
const commitTimes = (atNight: boolean) =>
  atNight
    ? { authoredAt: "2026-03-15T02:30:00Z", committedAtByAuthor: "2026-03-14T23:30:00-03:00" }
    : { authoredAt: "2026-03-14T13:00:00Z", committedAtByAuthor: "2026-03-14T10:00:00-03:00" };

/**
 * Repositório amostrado com `total` commits, dos quais `withAi` têm coautoria
 * de IA e `atNight` foram escritos de madrugada (os demais, de manhã).
 */
const sampled = (
  total: number,
  withAi = 0,
  rootEntries: string[] = ["README.md"],
  atNight = 0,
): RawSampledRepository => ({
  nameWithOwner: "octocat/site",
  rootEntries,
  commits: Array.from({ length: total }, (_, index) => ({
    message: index < withAi ? "Ajusta o login\n\nCo-Authored-By: Claude <noreply@anthropic.com>" : "Ajusta o login",
    ...commitTimes(index >= total - atNight),
  })),
});

/** Amostra com um pouco de IA (nem Vibe Coder, nem Artesão) e `atNight` de 40 commits escritos de madrugada. */
const sampledWithNightCommits = (atNight: number): RawSampledRepository[] => [sampled(40, 4, ["README.md"], atNight)];

/** Uma amostra com um pouco de IA: nem Vibe Coder, nem Artesão. */
const SOME_AI = [sampled(40, 4)];

/** Commits em um repositório com as linguagens informadas, todas com o mesmo volume de código. */
const inLanguages = (...names: string[]): RawRepositoryContribution[] => [
  {
    nameWithOwner: "octocat/site",
    type: "commits",
    contributions: 100,
    languages: names.map((name) => ({ name, color: null, size: 1000 })),
  },
];

const rawProfile = (overrides: Partial<RawProfileData> = {}): RawProfileData => {
  const days = overrides.calendar ?? ordinaryYear;
  const total = days.reduce((sum, day) => sum + day.count, 0);
  return {
    login: "octocat",
    name: "The Octocat",
    avatarUrl: "https://avatars.githubusercontent.com/u/583231",
    totalContributions: total,
    contributionCounts: { commits: total, pullRequests: 0, issues: 0, reviews: 0 },
    calendar: days,
    repositoryContributions: inLanguages("TypeScript"),
    ownedRepositories: [],
    followers: 0,
    sampledRepositories: SOME_AI,
    ...overrides,
  };
};

const personaOf = (overrides: Partial<RawProfileData> = {}) => buildRetrospective(rawProfile(overrides), YEAR).persona;

/** Se a persona veio de um sinal forte ou só da maior pontuação. */
const strengthOf = (overrides: Partial<RawProfileData> = {}) =>
  buildRetrospective(rawProfile(overrides), YEAR).personaStrength;

/** Contagens por tipo com os reviews e os commits informados, e nada de pull requests e issues. */
const withReviews = (reviews: number, commits: number) => ({ commits, pullRequests: 0, issues: 0, reviews });

describe("persona", () => {
  describe("cada persona é alcançada por um perfil representativo", () => {
    it("Modo Avião: ano sem nenhuma contribuição", () => {
      expect(personaOf({ calendar: calendar(() => 0) })).toBe("airplane");
    });

    it("Vibe Coder: mais de 40% dos commits amostrados com coautoria de IA", () => {
      expect(personaOf({ sampledRepositories: [sampled(50, 30)] })).toBe("vibeCoder");
    });

    it("Artesão: amostra suficiente, nenhum sinal de IA e nenhum hábito forte", () => {
      expect(personaOf({ sampledRepositories: [sampled(50)] })).toBe("artisan");
    });

    it("Coruja: 30% ou mais dos commits com hora conhecida escritos de madrugada", () => {
      expect(personaOf({ sampledRepositories: sampledWithNightCommits(20) })).toBe("owl");
    });

    it("Maratonista de Streak: 30 dias seguidos ou mais com contribuição", () => {
      expect(personaOf({ calendar: withStreak(45) })).toBe("streakRunner");
    });

    it("Guerreiro de Fim de Semana: 40% ou mais das contribuições no sábado e no domingo", () => {
      expect(personaOf({ calendar: withWeekendShare(3, 1) })).toBe("weekendWarrior");
    });

    it("Revisor Implacável: 30% ou mais das contribuições são reviews", () => {
      expect(personaOf({ contributionCounts: withReviews(50, 50) })).toBe("reviewer");
    });

    it("Poliglota: quatro ou mais linguagens com pelo menos 10% do ano cada", () => {
      expect(personaOf({ repositoryContributions: inLanguages("TypeScript", "Go", "Rust", "Python") })).toBe("polyglot");
    });
  });

  describe("Modo Avião vem antes de tudo", () => {
    it("ano quase vazio (menos de 10 contribuições) também é Modo Avião, mesmo com sinais fortes", () => {
      const nineOnWeekends = calendar((dayOfYear, weekday) => (weekday === 6 && dayOfYear < 63 ? 1 : 0));

      expect(
        personaOf({
          calendar: nineOnWeekends,
          sampledRepositories: [sampled(50, 50)],
          contributionCounts: withReviews(9, 0),
        }),
      ).toBe("airplane");
    });

    it("com 10 contribuições o ano já não é quase vazio", () => {
      const tenOnWeekends = calendar((dayOfYear, weekday) => (weekday === 6 && dayOfYear < 70 ? 1 : 0));

      expect(personaOf({ calendar: tenOnWeekends })).not.toBe("airplane");
    });
  });

  describe("a coautoria de IA vem antes dos hábitos; a falta dela, depois", () => {
    // Streak de 365 dias, fim de semana e reviews acima do limiar e quatro linguagens; a madrugada vem da amostra.
    const everyStrongHabit: Partial<RawProfileData> = {
      calendar: calendar((_, weekday) => (isWeekend(weekday) ? 9 : 1)),
      contributionCounts: withReviews(50, 50),
      repositoryContributions: inLanguages("TypeScript", "Go", "Rust", "Python"),
    };
    const allAtNight = 50;

    it("Vibe Coder vence qualquer hábito forte", () => {
      const sampledRepositories = [sampled(50, 30, ["README.md"], allAtNight)];

      expect(personaOf({ ...everyStrongHabit, sampledRepositories })).toBe("vibeCoder");
    });

    // Não ver IA nos commits não prova que ela não foi usada: é o sinal mais fraco, e um hábito medido vale mais.
    it("qualquer hábito forte vence o Artesão", () => {
      const sampledRepositories = [sampled(50, 0, ["README.md"], allAtNight)];

      expect(personaOf({ ...everyStrongHabit, sampledRepositories })).toBe("owl");
      expect(personaOf({ calendar: withStreak(45), sampledRepositories: [sampled(50)] })).toBe("streakRunner");
      expect(personaOf({ contributionCounts: withReviews(50, 50), sampledRepositories: [sampled(50)] })).toBe("reviewer");
    });

    it("sem hábito forte, o Artesão vem antes da inclinação", () => {
      // Streak de 29 dias: a inclinação mais alta possível, ainda abaixo do limiar.
      expect(personaOf({ calendar: withStreak(29), sampledRepositories: [sampled(50)] })).toBe("artisan");
    });

    it("exatamente 40% de coautoria ainda não é Vibe Coder", () => {
      expect(personaOf({ calendar: withStreak(45), sampledRepositories: [sampled(50, 20)] })).toBe("streakRunner");
    });

    it("um único commit com IA já tira o Artesão", () => {
      expect(personaOf({ sampledRepositories: [sampled(50, 1)] })).toBe("streakRunner");
    });

    it("sem amostra suficiente não há Vibe Coder nem Artesão: 0% sem base não é 0%", () => {
      expect(personaOf({ sampledRepositories: [sampled(19)] })).toBe("streakRunner");
      expect(personaOf({ sampledRepositories: [sampled(19, 19)] })).toBe("streakRunner");
      expect(personaOf({ sampledRepositories: null })).toBe("streakRunner");
    });

    it("zero coautoria com arquivo de instrução para agentes não é Artesão: há sinal de IA", () => {
      expect(personaOf({ sampledRepositories: [sampled(50, 0, ["README.md", "AGENTS.md"])] })).toBe("streakRunner");
    });
  });

  describe("limiares de sinal forte", () => {
    it("30% dos commits de madrugada é forte; abaixo disso, não", () => {
      expect(personaOf({ calendar: withStreak(45), sampledRepositories: sampledWithNightCommits(12) })).toBe("owl");
      expect(personaOf({ calendar: withStreak(45), sampledRepositories: sampledWithNightCommits(11) })).toBe("streakRunner");
    });

    it.each([
      ["22h00", true],
      ["04h59", true],
      ["21h59", false],
      ["05h00", false],
    ])("a madrugada vai das 22h às 4h59: commit às %s conta? %s", (time, countsAsNight) => {
      // 12 de 40 commits (30%, o limiar) na hora testada; os demais, às 10h.
      const borderline: RawSampledRepository = {
        nameWithOwner: "octocat/site",
        rootEntries: ["README.md"],
        commits: Array.from({ length: 40 }, (_, index) => {
          const committedAtByAuthor = `2026-03-14T${index < 12 ? time.replace("h", ":") : "10:00"}:00-03:00`;
          return {
            message: index < 4 ? "Ajusta o login\n\nCo-Authored-By: Claude <noreply@anthropic.com>" : "Ajusta o login",
            authoredAt: new Date(committedAtByAuthor).toISOString(),
            committedAtByAuthor,
          };
        }),
      };

      expect(personaOf({ calendar: withStreak(45), sampledRepositories: [borderline] })).toBe(
        countsAsNight ? "owl" : "streakRunner",
      );
    });

    it("sem commits suficientes com fuso conhecido, a hora não conta: não há Coruja no chute", () => {
      const allAtNightWithoutTimeZone: RawSampledRepository[] = [
        {
          nameWithOwner: "octocat/site",
          rootEntries: ["README.md"],
          commits: Array.from({ length: 40 }, (_, index) => ({
            message: index < 4 ? "Ajusta o login\n\nCo-Authored-By: Claude <noreply@anthropic.com>" : "Ajusta o login",
            authoredAt: "2026-03-15T02:30:00Z",
            committedAtByAuthor: null,
          })),
        },
      ];

      expect(personaOf({ sampledRepositories: allAtNightWithoutTimeZone })).toBe("streakRunner");
    });

    it("streak de 30 dias é forte; de 29, não", () => {
      const strongReviews = withReviews(30, 70);

      expect(personaOf({ calendar: withStreak(30), contributionCounts: strongReviews })).toBe("streakRunner");
      expect(personaOf({ calendar: withStreak(29), contributionCounts: strongReviews })).toBe("reviewer");
    });

    it("40% das contribuições no fim de semana é forte; abaixo disso, não", () => {
      const strongReviews = withReviews(30, 70);

      // Sábados com 2 e quartas com 3: exatamente 40% no fim de semana.
      expect(personaOf({ calendar: withWeekendShare(2, 3), contributionCounts: strongReviews })).toBe("weekendWarrior");
      // Sábados com 3 e quartas com 5: 37,5%.
      expect(personaOf({ calendar: withWeekendShare(3, 5), contributionCounts: strongReviews })).toBe("reviewer");
    });

    it("30% de reviews é forte; abaixo disso, não", () => {
      const fourLanguages = inLanguages("TypeScript", "Go", "Rust", "Python");

      expect(personaOf({ contributionCounts: withReviews(30, 70), repositoryContributions: fourLanguages })).toBe(
        "reviewer",
      );
      expect(personaOf({ contributionCounts: withReviews(29, 71), repositoryContributions: fourLanguages })).toBe(
        "polyglot",
      );
    });

    it("linguagem com exatamente 10% do ano conta para o Poliglota; com menos, não", () => {
      const withFourthLanguage = (thirdSize: number, fourthSize: number): RawRepositoryContribution[] => [
        {
          nameWithOwner: "octocat/site",
          type: "commits",
          contributions: 100,
          languages: [
            { name: "TypeScript", color: null, size: 4000 },
            { name: "Go", color: null, size: 3000 },
            { name: "Rust", color: null, size: thirdSize },
            { name: "Shell", color: null, size: fourthSize },
          ],
        },
      ];

      expect(strengthOf({ repositoryContributions: withFourthLanguage(2000, 1000) })).toBe("strong");
      expect(personaOf({ repositoryContributions: withFourthLanguage(2000, 1000) })).toBe("polyglot");
      // 9,9%: a quarta linguagem não conta, e o Poliglota fica só como inclinação.
      expect(strengthOf({ repositoryContributions: withFourthLanguage(2010, 990) })).toBe("leaning");
    });

    it("com menos de 20 contribuições, fim de semana e reviews não sustentam um hábito", () => {
      // Todo sábado até somar 19 e depois 20 contribuições: 100% no fim de semana nos dois casos.
      const saturdays = (count: number) => calendar((dayOfYear, weekday) => (weekday === 6 && dayOfYear < count * 7 ? 1 : 0));

      expect(personaOf({ calendar: saturdays(19) })).toBe("streakRunner");
      expect(strengthOf({ calendar: saturdays(19) })).toBe("leaning");
      expect(personaOf({ calendar: saturdays(20) })).toBe("weekendWarrior");
      expect(strengthOf({ calendar: saturdays(20) })).toBe("strong");

      // Só reviews: 19 não bastam, 20 bastam.
      expect(personaOf({ contributionCounts: withReviews(19, 0) })).toBe("streakRunner");
      expect(personaOf({ contributionCounts: withReviews(20, 0) })).toBe("reviewer");
    });

    it("linguagem com menos de 10% do ano não conta para o Poliglota", () => {
      const threeAndATrace: RawRepositoryContribution[] = [
        {
          nameWithOwner: "octocat/site",
          type: "commits",
          contributions: 100,
          languages: [
            { name: "TypeScript", color: null, size: 4000 },
            { name: "Go", color: null, size: 3000 },
            { name: "Rust", color: null, size: 2500 },
            { name: "Shell", color: null, size: 500 },
          ],
        },
      ];

      // Com três linguagens relevantes o Poliglota não é forte; os 15 dias de streak pontuam menos que ele.
      expect(personaOf({ calendar: withStreak(15), repositoryContributions: threeAndATrace })).toBe("polyglot");
      // Se a quarta linguagem contasse, o Poliglota seria forte e venceria sem depender de pontuação.
      expect(personaOf({ calendar: withStreak(29), repositoryContributions: threeAndATrace })).toBe("streakRunner");
    });
  });

  describe("empates seguem a ordem de prioridade", () => {
    const strongStreakOnWeekends = calendar((dayOfYear, weekday) => {
      if (dayOfYear >= 60 && dayOfYear < 105) return isWeekend(weekday) ? 9 : 1;
      return 0;
    });
    const strongReviews = withReviews(50, 50);
    const fourLanguages = inLanguages("TypeScript", "Go", "Rust", "Python");

    it("com todos os sinais fortes, vence a Coruja", () => {
      expect(
        personaOf({
          sampledRepositories: sampledWithNightCommits(40),
          calendar: strongStreakOnWeekends,
          contributionCounts: strongReviews,
          repositoryContributions: fourLanguages,
        }),
      ).toBe("owl");
    });

    it("sem madrugada forte, o Maratonista vem antes dos demais", () => {
      expect(
        personaOf({
          calendar: strongStreakOnWeekends,
          contributionCounts: strongReviews,
          repositoryContributions: fourLanguages,
        }),
      ).toBe("streakRunner");
    });

    it("sem streak forte, o Guerreiro de Fim de Semana vem antes do Revisor e do Poliglota", () => {
      expect(
        personaOf({
          calendar: withWeekendShare(3, 1),
          contributionCounts: strongReviews,
          repositoryContributions: fourLanguages,
        }),
      ).toBe("weekendWarrior");
    });

    it("o Revisor vem antes do Poliglota", () => {
      expect(personaOf({ contributionCounts: strongReviews, repositoryContributions: fourLanguages })).toBe("reviewer");
    });

    it("um sinal forte vence outro mais intenso que vem depois na ordem", () => {
      // Streak no limiar exato contra reviews muito acima do limiar: a ordem decide, não a intensidade.
      expect(personaOf({ calendar: withStreak(30), contributionCounts: withReviews(95, 5) })).toBe("streakRunner");
    });
  });

  describe("sem sinal forte, vence a maior pontuação", () => {
    it("a pontuação é o quanto o sinal chegou perto do próprio limiar", () => {
      // 24 dias de streak (80% do limiar) contra 15% de reviews (50% do limiar).
      expect(personaOf({ calendar: withStreak(24), contributionCounts: withReviews(15, 85) })).toBe("streakRunner");
      // 6 dias de streak (20% do limiar) contra 27% de reviews (90% do limiar).
      expect(personaOf({ calendar: withStreak(6), contributionCounts: withReviews(27, 73) })).toBe("reviewer");
    });

    it("a madrugada também pontua abaixo do limiar", () => {
      // 9 de 40 commits de madrugada (75% do limiar) contra 15 dias de streak (50% do limiar).
      expect(personaOf({ calendar: withStreak(15), sampledRepositories: sampledWithNightCommits(9) })).toBe("owl");
    });

    it("pontuações iguais seguem a ordem de prioridade", () => {
      // 20 dias de streak: dois terços do limiar. Três linguagens: duas além da primeira, de três até o limiar.
      const profile = {
        calendar: withStreak(20),
        repositoryContributions: inLanguages("TypeScript", "Go", "Rust"),
      };

      expect(personaOf(profile)).toBe("streakRunner");
      // Um dia a menos de streak desfaz o empate a favor do Poliglota.
      expect(personaOf({ ...profile, calendar: withStreak(19) })).toBe("polyglot");
    });

    it("uma linguagem só não pontua para o Poliglota", () => {
      // Streak de 1 dia: a menor pontuação possível, e ainda assim maior que a de uma linguagem só.
      expect(personaOf({ repositoryContributions: inLanguages("TypeScript") })).toBe("streakRunner");
    });

    it("o uso de IA abaixo do limiar não pontua: Vibe Coder só acima de 40%", () => {
      expect(personaOf({ sampledRepositories: [sampled(50, 19)] })).toBe("streakRunner");
    });

    it("um perfil sem nada que se destaque ainda recebe uma persona", () => {
      expect(
        personaOf({ repositoryContributions: [], contributionCounts: withReviews(0, 0), sampledRepositories: [] }),
      ).toBe("streakRunner");
    });
  });

  describe("a persona diz se veio de um sinal forte ou só de uma inclinação", () => {
    it("Modo Avião, Vibe Coder e Artesão são sempre fortes", () => {
      expect(strengthOf({ calendar: calendar(() => 0) })).toBe("strong");
      expect(strengthOf({ sampledRepositories: [sampled(50, 21)] })).toBe("strong");
      expect(strengthOf({ sampledRepositories: [sampled(40)] })).toBe("strong");
    });

    it("um hábito no limiar é forte", () => {
      expect(strengthOf({ calendar: withStreak(30) })).toBe("strong");
      expect(strengthOf({ contributionCounts: withReviews(30, 70) })).toBe("strong");
    });

    it("sem sinal forte, a persona de maior pontuação é só uma inclinação", () => {
      expect(strengthOf({ calendar: withStreak(29) })).toBe("leaning");
      expect(strengthOf({ contributionCounts: withReviews(27, 73) })).toBe("leaning");
      // O perfil sem nada que se destaque: a frase não pode afirmar um hábito que ele não tem.
      expect(
        strengthOf({ repositoryContributions: [], contributionCounts: withReviews(0, 0), sampledRepositories: [] }),
      ).toBe("leaning");
    });
  });

  describe("o fim de semana só pontua acima do que seria uma semana uniforme", () => {
    it("dois sétimos das contribuições no fim de semana é o esperado de qualquer semana e não pontua", () => {
      // 2 em cada sábado e 5 em cada quarta: exatamente 2/7 no fim de semana. Sobra o streak de 1 dia.
      expect(personaOf({ calendar: withWeekendShare(2, 5) })).toBe("streakRunner");
    });

    it("acima disso, pontua pelo quanto do caminho até o limiar já foi andado", () => {
      // 1 em cada sábado e 2 em cada quarta: um terço no fim de semana, a meio caminho entre 2/7 e 40%.
      expect(personaOf({ calendar: withWeekendShare(1, 2) })).toBe("weekendWarrior");
      // Dois terços do caminho até o limiar de reviews vencem esse meio caminho.
      expect(personaOf({ calendar: withWeekendShare(1, 2), contributionCounts: withReviews(20, 80) })).toBe("reviewer");
    });
  });

  describe("o mesmo perfil recebe sempre a mesma persona", () => {
    it("construir de novo dá o mesmo resultado", () => {
      const profile = rawProfile({ calendar: withStreak(24), contributionCounts: withReviews(15, 85) });

      expect(buildRetrospective(profile, YEAR).persona).toBe(buildRetrospective(profile, YEAR).persona);
    });

    it("a ordem em que os dados chegam da API não muda a persona", () => {
      const profile = rawProfile({
        calendar: withStreak(15),
        contributionCounts: withReviews(15, 85),
        repositoryContributions: [
          ...inLanguages("TypeScript", "Go"),
          { nameWithOwner: "octocat/api", type: "commits", contributions: 100, languages: [{ name: "Rust", color: null, size: 10 }] },
        ],
      });
      const reversed = {
        ...profile,
        calendar: [...profile.calendar].reverse(),
        repositoryContributions: [...profile.repositoryContributions].reverse().map((repository) => ({
          ...repository,
          languages: [...repository.languages].reverse(),
        })),
      };

      expect(buildRetrospective(reversed, YEAR).persona).toBe(buildRetrospective(profile, YEAR).persona);
    });
  });
});
