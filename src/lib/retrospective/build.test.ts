import { describe, expect, it } from "vitest";
import { buildRetrospective } from "./build";
import type {
  ContributionType,
  RawCalendarDay,
  RawProfileData,
  RawRepositoryContribution,
  RawSampledRepository,
} from "./types";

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
  repositoryContributions: [],
  ownedRepositories: [],
  followers: 0,
  sampledRepositories: [],
  ...overrides,
});

const CLAUDE_TRAILER = "Co-Authored-By: Claude <noreply@anthropic.com>";

/** Repositório amostrado com um commit por mensagem informada. */
const sampled = (
  nameWithOwner: string,
  messages: string[],
  rootEntries: string[] = ["README.md", "src"],
): RawSampledRepository => ({
  nameWithOwner,
  rootEntries,
  commits: messages.map((message) => ({
    message,
    authoredAt: "2026-03-14T13:00:00Z",
    committedAtByAuthor: "2026-03-14T10:00:00-03:00",
  })),
});

/**
 * Repositório amostrado com `count` commits iguais para cada par informado: a
 * data de autoria (sempre em UTC, como a API devolve) e a data de commit com o
 * fuso do autor, ou `null` quando quem commitou foi outra pessoa ou o GitHub.
 */
const sampledAt = (
  commitsByDate: [authoredAt: string, committedAtByAuthor: string | null, count: number][],
): RawSampledRepository => ({
  nameWithOwner: "octocat/site",
  rootEntries: [],
  commits: commitsByDate.flatMap(([authoredAt, committedAtByAuthor, count]) =>
    Array.from({ length: count }, () => ({ message: "Ajusta o fluxo de login", authoredAt, committedAtByAuthor })),
  ),
});

/** Horas de commit de um perfil com a amostra informada. */
const commitHoursOf = (sampledRepositories: RawSampledRepository[] | null) =>
  buildRetrospective(rawProfile({ sampledRepositories }), YEAR).commitHours;

/** `count` mensagens de commit iguais, com o trailer informado quando há. */
const messages = (count: number, trailer?: string): string[] =>
  Array.from({ length: count }, () => (trailer ? `Ajusta o fluxo de login\n\n${trailer}` : "Ajusta o fluxo de login"));

/** Índice Vibecode de um perfil com a amostra informada; falha se vier sem dados. */
const measuredVibecodeOf = (sampledRepositories: RawSampledRepository[]) => {
  const { vibecode } = buildRetrospective(rawProfile({ sampledRepositories }), YEAR);
  if (vibecode.kind !== "measured") throw new Error("esperava um índice medido");
  return vibecode;
};

/** Contribuições em um repositório: commits, a menos que outro tipo seja informado, e sem linguagens por padrão. */
const inRepository = (
  nameWithOwner: string,
  contributions: number,
  languages: RawRepositoryContribution["languages"] = [],
  type: ContributionType = "commits",
): RawRepositoryContribution => ({ nameWithOwner, type, contributions, languages });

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

  it("lista os três repositórios com mais contribuições, do maior para o menor", () => {
    const { topRepositories } = buildRetrospective(
      rawProfile({
        repositoryContributions: [
          inRepository("octocat/dotfiles", 5),
          inRepository("octocat/hello-world", 120),
          inRepository("github/docs", 30),
          inRepository("octocat/spoon-knife", 60),
        ],
      }),
      YEAR,
    );

    expect(topRepositories).toEqual([
      { nameWithOwner: "octocat/hello-world", owner: "octocat", name: "hello-world", contributions: 120, share: 1 },
      { nameWithOwner: "octocat/spoon-knife", owner: "octocat", name: "spoon-knife", contributions: 60, share: 0.5 },
      { nameWithOwner: "github/docs", owner: "github", name: "docs", contributions: 30, share: 0.25 },
    ]);
  });

  it("soma as contribuições de tipos diferentes no mesmo repositório", () => {
    const { topRepositories } = buildRetrospective(
      rawProfile({
        repositoryContributions: [
          inRepository("octocat/hello-world", 10),
          inRepository("github/docs", 15),
          inRepository("octocat/hello-world", 4, [], "pullRequests"),
          inRepository("octocat/hello-world", 5, [], "reviews"),
          inRepository("octocat/hello-world", 1, [], "issues"),
        ],
      }),
      YEAR,
    );

    expect(topRepositories.map(({ nameWithOwner, contributions }) => [nameWithOwner, contributions])).toEqual([
      ["octocat/hello-world", 20],
      ["github/docs", 15],
    ]);
  });

  it("em caso de empate entre repositórios, segue a ordem alfabética", () => {
    const { topRepositories } = buildRetrospective(
      rawProfile({
        repositoryContributions: [
          inRepository("octocat/zeta", 7),
          inRepository("octocat/beta", 7),
          inRepository("octocat/alpha", 7),
          inRepository("octocat/gamma", 7),
        ],
      }),
      YEAR,
    );

    expect(topRepositories.map((repository) => repository.name)).toEqual(["alpha", "beta", "gamma"]);
  });

  it("perfil com menos de três repositórios lista só os que existem, sem os zerados", () => {
    const { topRepositories } = buildRetrospective(
      rawProfile({
        repositoryContributions: [inRepository("octocat/hello-world", 9), inRepository("octocat/parado", 0)],
      }),
      YEAR,
    );

    expect(topRepositories.map((repository) => repository.name)).toEqual(["hello-world"]);
  });

  it("pondera as linguagens pelas contribuições em cada repositório, não pelo tamanho do repositório", () => {
    const { topLanguages } = buildRetrospective(
      rawProfile({
        repositoryContributions: [
          // Repositório gigante, mas com poucas contribuições: não pode dominar o ano.
          inRepository("torvalds/linux", 10, [{ name: "C", color: "#555555", size: 1_000_000_000 }]),
          inRepository("octocat/site", 90, [
            { name: "TypeScript", color: "#3178c6", size: 3_000 },
            { name: "CSS", color: "#663399", size: 1_000 },
          ]),
        ],
      }),
      YEAR,
    );

    expect(topLanguages).toEqual([
      { name: "TypeScript", color: "#3178c6", fraction: 0.675, share: 1 },
      { name: "CSS", color: "#663399", fraction: 0.225, share: 0.225 / 0.675 },
      { name: "C", color: "#555555", fraction: 0.1, share: 0.1 / 0.675 },
    ]);
  });

  it("soma a mesma linguagem entre repositórios e fica com as cinco maiores", () => {
    const language = (name: string) => [{ name, color: null, size: 100 }];
    const { topLanguages } = buildRetrospective(
      rawProfile({
        repositoryContributions: [
          inRepository("octocat/a", 30, language("Go")),
          inRepository("octocat/b", 25, language("Rust")),
          inRepository("octocat/c", 20, language("Go")),
          inRepository("octocat/d", 10, language("Python")),
          inRepository("octocat/e", 8, language("Shell")),
          inRepository("octocat/f", 5, language("Lua")),
          inRepository("octocat/g", 2, language("Nix")),
        ],
      }),
      YEAR,
    );

    expect(topLanguages.map(({ name, fraction }) => [name, fraction])).toEqual([
      ["Go", 0.5],
      ["Rust", 0.25],
      ["Python", 0.1],
      ["Shell", 0.08],
      ["Lua", 0.05],
    ]);
  });

  it("só commits e pull requests contam como uso de linguagem; issues e reviews, não", () => {
    const rust = [{ name: "Rust", color: "#dea584", size: 100 }];
    const go = [{ name: "Go", color: "#00ADD8", size: 100 }];
    const { topLanguages, topRepositories } = buildRetrospective(
      rawProfile({
        repositoryContributions: [
          inRepository("octocat/cli", 6, go),
          inRepository("octocat/cli", 2, go, "pullRequests"),
          // Revisar e abrir issues no projeto dos outros não é escrever na linguagem dele.
          inRepository("rust-lang/rust", 300, rust, "reviews"),
          inRepository("rust-lang/rust", 50, rust, "issues"),
          inRepository("rust-lang/rust", 2, rust, "pullRequests"),
        ],
      }),
      YEAR,
    );

    expect(topLanguages.map(({ name, fraction }) => [name, fraction])).toEqual([
      ["Go", 0.8],
      ["Rust", 0.2],
    ]);
    // O ranking de repositórios continua contando tudo.
    expect(topRepositories[0]).toMatchObject({ nameWithOwner: "rust-lang/rust", contributions: 352 });
  });

  it("repositórios sem linguagem detectada não entram na conta das linguagens", () => {
    const { topLanguages } = buildRetrospective(
      rawProfile({
        repositoryContributions: [
          inRepository("octocat/anotacoes", 500),
          inRepository("octocat/vazio", 40, [{ name: "HTML", color: "#e34c26", size: 0 }]),
          inRepository("octocat/site", 10, [{ name: "Go", color: "#00ADD8", size: 10 }]),
        ],
      }),
      YEAR,
    );

    expect(topLanguages).toEqual([{ name: "Go", color: "#00ADD8", fraction: 1, share: 1 }]);
  });

  it("soma as estrelas dos repositórios próprios e traz os seguidores", () => {
    const { reach } = buildRetrospective(
      rawProfile({ ownedRepositories: [{ stars: 1200 }, { stars: 34 }, { stars: 0 }], followers: 87 }),
      YEAR,
    );

    expect(reach).toEqual({ stars: 1234, followers: 87 });
  });

  it("perfil sem estrelas e sem seguidores não tem alcance a mostrar", () => {
    const { reach } = buildRetrospective(rawProfile({ ownedRepositories: [{ stars: 0 }], followers: 0 }), YEAR);

    expect(reach).toBeNull();
  });

  it("perfil sem repositórios públicos fica sem rankings e com zero estrelas", () => {
    const retrospective = buildRetrospective(
      rawProfile({ repositoryContributions: [], ownedRepositories: [], followers: 3 }),
      YEAR,
    );

    expect(retrospective.topRepositories).toEqual([]);
    expect(retrospective.topLanguages).toEqual([]);
    expect(retrospective.reach).toEqual({ stars: 0, followers: 3 });
  });

  it("mede a proporção de commits com coautoria de IA somando os repositórios amostrados", () => {
    const vibecode = measuredVibecodeOf([
      sampled("octocat/site", [...messages(10, CLAUDE_TRAILER), ...messages(20)]),
      sampled("octocat/api", messages(10)),
    ]);

    expect(vibecode).toMatchObject({
      level: "pair",
      fraction: 0.25,
      aiCommits: 10,
      sampledCommits: 40,
      sampledRepositories: 2,
      tools: [{ name: "Claude", commits: 10, share: 1 }],
    });
  });

  it("acima de 40% de coautoria é vibe coder; exatamente 40% ainda não", () => {
    const above = measuredVibecodeOf([sampled("octocat/site", [...messages(41, CLAUDE_TRAILER), ...messages(59)])]);
    const atThreshold = measuredVibecodeOf([sampled("octocat/site", [...messages(40, CLAUDE_TRAILER), ...messages(60)])]);

    expect(above).toMatchObject({ level: "vibe", fraction: 0.41 });
    expect(atThreshold).toMatchObject({ level: "pair", fraction: 0.4 });
  });

  it("0% com amostra suficiente e nenhum arquivo de instrução é feito à mão", () => {
    const vibecode = measuredVibecodeOf([sampled("octocat/site", messages(20))]);

    expect(vibecode).toMatchObject({
      level: "handmade",
      fraction: 0,
      aiCommits: 0,
      sampledCommits: 20,
      tools: [],
      agentInstructionFiles: [],
    });
  });

  it("amostra insuficiente fica sem dados, nunca zero, mesmo com coautoria nos poucos commits", () => {
    const withoutAi = buildRetrospective(rawProfile({ sampledRepositories: [sampled("octocat/site", messages(19))] }), YEAR);
    const withAi = buildRetrospective(
      rawProfile({ sampledRepositories: [sampled("octocat/site", messages(19, CLAUDE_TRAILER))] }),
      YEAR,
    );

    expect(withoutAi.vibecode).toEqual({ kind: "no_data", reason: "insufficient_sample", sampledCommits: 19 });
    expect(withAi.vibecode).toEqual({ kind: "no_data", reason: "insufficient_sample", sampledCommits: 19 });
  });

  it("perfil sem repositórios públicos com commits fica com o índice sem dados", () => {
    const { vibecode } = buildRetrospective(rawProfile({ sampledRepositories: [] }), YEAR);

    expect(vibecode).toEqual({ kind: "no_data", reason: "insufficient_sample", sampledCommits: 0 });
  });

  it("amostra que não pôde ser lida fica sem dados, com o motivo, em vez de parecer um perfil sem commits", () => {
    const { vibecode } = buildRetrospective(rawProfile({ sampledRepositories: null }), YEAR);

    expect(vibecode).toEqual({ kind: "no_data", reason: "sample_unavailable", sampledCommits: 0 });
  });

  it("reconhece o trailer de coautoria em qualquer combinação de maiúsculas e com espaços sobrando", () => {
    const vibecode = measuredVibecodeOf([
      sampled("octocat/site", [
        ...messages(5, "Co-authored-by: Claude <noreply@anthropic.com>"),
        ...messages(5, "CO-AUTHORED-BY: CLAUDE <NOREPLY@ANTHROPIC.COM>"),
        ...messages(5, "  co-authored-by:   Claude Opus 4.5 <noreply@anthropic.com>  "),
        ...messages(5),
      ]),
    ]);

    expect(vibecode.aiCommits).toBe(15);
    expect(vibecode.tools).toEqual([{ name: "Claude", commits: 15, share: 1 }]);
  });

  it("identifica cada ferramenta pelo trailer e as ordena por commits", () => {
    const vibecode = measuredVibecodeOf([
      sampled("octocat/site", [
        ...messages(4, "Co-authored-by: Copilot <175728472+Copilot@users.noreply.github.com>"),
        ...messages(2, "Co-authored-by: GitHub Copilot <noreply@github.com>"),
        ...messages(4, "Co-authored-by: Cursor <cursoragent@cursor.com>"),
        ...messages(3, CLAUDE_TRAILER),
        ...messages(2, "Co-authored-by: Codex <noreply@openai.com>"),
        ...messages(1, "Co-authored-by: aider (gpt-4o) <noreply@aider.chat>"),
        ...messages(1, "Co-authored-by: google-labs-jules[bot] <161369871+google-labs-jules[bot]@users.noreply.github.com>"),
        ...messages(1, "Co-authored-by: Devin AI <158243242+devin-ai-integration[bot]@users.noreply.github.com>"),
        ...messages(2),
      ]),
    ]);

    expect(vibecode.aiCommits).toBe(18);
    expect(vibecode.tools).toEqual([
      { name: "Copilot", commits: 6, share: 1 },
      { name: "Cursor", commits: 4, share: 4 / 6 },
      { name: "Claude", commits: 3, share: 0.5 },
    ]);
    expect(vibecode.otherTools).toBe(4);
  });

  it("um commit com duas ferramentas conta uma vez no índice e uma vez para cada ferramenta", () => {
    const both = `${CLAUDE_TRAILER}\nCo-authored-by: Cursor <cursoragent@cursor.com>`;
    const vibecode = measuredVibecodeOf([sampled("octocat/site", [...messages(5, both), ...messages(15)])]);

    expect(vibecode.aiCommits).toBe(5);
    expect(vibecode.fraction).toBe(0.25);
    expect(vibecode.tools).toEqual([
      { name: "Claude", commits: 5, share: 1 },
      { name: "Cursor", commits: 5, share: 1 },
    ]);
  });

  it("coautoria de gente e menção a IA fora do trailer não contam", () => {
    const vibecode = measuredVibecodeOf([
      sampled("octocat/site", [
        ...messages(5, "Co-authored-by: Claude Monet <claude@monet.example>"),
        ...messages(5, "Co-authored-by: Devin Souza <devin@empresa.example>"),
        ...messages(5, "Co-authored-by: Ana Lima <ana.lima@anthropic.com>"),
        ...messages(5, "Co-authored-by: Gemini Prado <gemini@pessoal.example>"),
        ...messages(5, "Co-authored-by: Copilot Fan <copilot.fan@pessoal.example>"),
        ...messages(5, "Co-authored-by: Aider Lima <aider.lima@pessoal.example>"),
        "Atualiza a doc do Claude e do Copilot",
        "Remove a linha Co-authored-by: Claude <noreply@anthropic.com> do template",
        "✨ feat: adiciona tela de login 🚀\n\n- item um\n- item dois\n- item três",
        ...messages(10),
      ]),
    ]);

    expect(vibecode).toMatchObject({ level: "handmade", aiCommits: 0, tools: [] });
  });

  it("arquivos de instrução para agentes na raiz contam como sinal secundário, sem mudar a proporção", () => {
    const vibecode = measuredVibecodeOf([
      sampled("octocat/site", messages(15), ["README.md", "AGENTS.md", ".cursor", "src"]),
      sampled("octocat/api", messages(5), ["agents.md", "CLAUDE.md", "package.json"]),
      sampled("octocat/docs", messages(5), ["docs", "LICENSE"]),
    ]);

    expect(vibecode).toMatchObject({
      level: "undercover",
      fraction: 0,
      agentInstructionFiles: [".cursor", "AGENTS.md", "CLAUDE.md"],
    });
  });

  it("arquivos de instrução em repositórios de terceiros não contam: o sinal é só dos repositórios do perfil", () => {
    const vibecode = measuredVibecodeOf([
      sampled("octocat/site", messages(20)),
      sampled("kubernetes/kubernetes", messages(20), ["AGENTS.md", "CLAUDE.md"]),
      sampled("Octocat/Dotfiles", messages(5), [".cursorrules"]),
    ]);

    expect(vibecode).toMatchObject({ level: "undercover", agentInstructionFiles: [".cursorrules"] });
    expect(measuredVibecodeOf([sampled("kubernetes/kubernetes", messages(20), ["AGENTS.md"])])).toMatchObject({
      level: "handmade",
      agentInstructionFiles: [],
    });
  });

  it("lista até três ferramentas e três arquivos de instrução, e conta o que ficou de fora", () => {
    const vibecode = measuredVibecodeOf([
      sampled(
        "octocat/site",
        [
          ...messages(4, CLAUDE_TRAILER),
          ...messages(3, "Co-authored-by: Cursor <cursoragent@cursor.com>"),
          ...messages(2, "Co-authored-by: Codex <noreply@openai.com>"),
          ...messages(1, "Co-authored-by: aider (gpt-4o) <noreply@aider.chat>"),
          ...messages(1, "Co-authored-by: Amp <amp@ampcode.com>"),
          ...messages(9),
        ],
        ["AGENTS.md", "CLAUDE.md", "GEMINI.md", ".cursorrules", ".windsurfrules"],
      ),
    ]);

    expect(vibecode.tools.map((tool) => tool.name)).toEqual(["Claude", "Cursor", "Codex"]);
    expect(vibecode.otherTools).toBe(2);
    expect(vibecode.agentInstructionFiles).toEqual([".cursorrules", ".windsurfrules", "AGENTS.md"]);
    expect(vibecode.otherAgentInstructionFiles).toBe(2);
  });

  it.each([
    ["Claude", "Claude Opus 4.5 <noreply@anthropic.com>"],
    ["Claude", "Claude Code <claude-code@exemplo.example>"],
    ["Copilot", "Copilot <175728472+Copilot@users.noreply.github.com>"],
    ["Copilot", "copilot-swe-agent[bot] <198982749+Copilot@users.noreply.github.com>"],
    ["Copilot", "GitHub Copilot <noreply@github.com>"],
    ["Cursor", "Cursor Agent <cursoragent@cursor.com>"],
    ["Codex", "Codex <noreply@openai.com>"],
    ["Gemini", "gemini-code-assist[bot] <176961590+gemini-code-assist[bot]@users.noreply.github.com>"],
    ["Jules", "google-labs-jules[bot] <161369871+google-labs-jules[bot]@users.noreply.github.com>"],
    ["Devin", "Devin AI <158243242+devin-ai-integration[bot]@users.noreply.github.com>"],
    ["Aider", "aider (gpt-4o) <noreply@aider.chat>"],
    ["Windsurf", "Windsurf <cascade@windsurf.com>"],
    ["Amp", "Amp <amp@ampcode.com>"],
    ["opencode", "opencode <noreply@opencode.ai>"],
  ])("reconhece %s pela assinatura %s", (tool, coAuthor) => {
    const vibecode = measuredVibecodeOf([sampled("octocat/site", messages(20, `Co-authored-by: ${coAuthor}`))]);

    expect(vibecode.tools).toEqual([{ name: tool, commits: 20, share: 1 }]);
  });

  it("arquivos de instrução de um repositório sem commits na amostra também contam", () => {
    const vibecode = measuredVibecodeOf([
      sampled("octocat/site", messages(20)),
      sampled("octocat/vazio", [], [".github", "GEMINI.md"]),
    ]);

    expect(vibecode).toMatchObject({ level: "undercover", sampledRepositories: 1, agentInstructionFiles: ["GEMINI.md"] });
  });

  it("aponta a hora favorita no horário local do autor, não em UTC", () => {
    // 22h em Brasília é 1h da manhã seguinte em UTC: sem o fuso, quem commita à noite viraria madrugador.
    const commitHours = commitHoursOf([
      sampledAt([
        ["2026-03-15T01:10:00Z", "2026-03-14T22:10:00-03:00", 12],
        ["2026-03-14T17:30:00Z", "2026-03-14T14:30:00-03:00", 8],
      ]),
    ]);

    expect(commitHours?.favoriteHour).toEqual({ hour: 22, commits: 12 });
    expect(commitHours?.commits).toBe(20);
  });

  it("traz as 24 horas do dia com os commits de cada uma e o peso em relação à maior", () => {
    const commitHours = commitHoursOf([
      sampledAt([
        ["2026-03-14T12:00:00Z", "2026-03-14T09:00:00-03:00", 20],
        ["2026-03-14T02:59:59Z", "2026-03-13T23:59:59-03:00", 5],
      ]),
    ]);

    expect(commitHours?.hours).toHaveLength(24);
    expect(commitHours?.hours.map(({ hour }) => hour)).toEqual(Array.from({ length: 24 }, (_, hour) => hour));
    expect(commitHours?.hours[9]).toEqual({ hour: 9, commits: 20, share: 1 });
    expect(commitHours?.hours[23]).toEqual({ hour: 23, commits: 5, share: 0.25 });
    expect(commitHours?.hours[0]).toEqual({ hour: 0, commits: 0, share: 0 });
  });

  it("soma os commits de todos os repositórios amostrados e, no empate, fica com a hora mais cedo", () => {
    const commitHours = commitHoursOf([
      sampledAt([["2026-05-02T23:00:00Z", "2026-05-02T20:00:00-03:00", 10]]),
      sampledAt([["2026-05-02T11:00:00Z", "2026-05-02T08:00:00-03:00", 10]]),
    ]);

    expect(commitHours?.favoriteHour).toEqual({ hour: 8, commits: 10 });
  });

  it("usa o instante de autoria com o fuso do commit, mesmo quando o commit foi refeito depois", () => {
    // Escrito às 9h e reescrito (rebase ou amend) às 18h: vale a hora em que foi escrito.
    const commitHours = commitHoursOf([sampledAt([["2026-06-01T12:00:00Z", "2026-06-03T18:00:00-03:00", 20]])]);

    expect(commitHours?.favoriteHour.hour).toBe(9);
  });

  it.each([
    ["UTC", "2026-06-01T12:40:00Z", "2026-06-01T12:40:00Z", 12],
    ["fuso positivo", "2026-06-01T12:40:00Z", "2026-06-01T21:40:00+09:00", 21],
    ["fuso de meia hora", "2026-06-01T12:40:00Z", "2026-06-01T18:10:00+05:30", 18],
    ["fuso que volta ao dia anterior", "2026-06-01T02:00:00Z", "2026-05-31T18:00:00-08:00", 18],
  ])("converte a hora com %s", (_, authoredAt, committedAtByAuthor, hour) => {
    expect(commitHoursOf([sampledAt([[authoredAt, committedAtByAuthor, 20]])])?.favoriteHour.hour).toBe(hour);
  });

  it("ignora commits sem fuso conhecido do autor", () => {
    const commitHours = commitHoursOf([
      sampledAt([
        ["2026-03-14T04:00:00Z", null, 60],
        ["2026-03-14T18:00:00Z", "2026-03-14T15:00:00-03:00", 20],
      ]),
    ]);

    expect(commitHours?.favoriteHour).toEqual({ hour: 15, commits: 20 });
    expect(commitHours?.commits).toBe(20);
  });

  it("não aponta hora quando menos de 20 commits têm fuso conhecido", () => {
    const withTimeZone: [string, string, number] = ["2026-03-14T18:00:00Z", "2026-03-14T15:00:00-03:00", 19];

    expect(commitHoursOf([sampledAt([withTimeZone])])).toBeNull();
    expect(commitHoursOf([sampledAt([withTimeZone, ["2026-03-14T04:00:00Z", null, 80]])])).toBeNull();
    expect(commitHoursOf([sampledAt([withTimeZone, ["data ilegível", "2026-03-14T15:00:00-03:00", 5]])])).toBeNull();
  });

  it("perfil sem amostra de commits não tem hora favorita", () => {
    expect(commitHoursOf([])).toBeNull();
    expect(commitHoursOf(null)).toBeNull();
  });
});

const repeat = (count: number, message: string): string[] => Array.from({ length: count }, () => message);

/** Mensagens todas diferentes, sem palavra em comum, para completar a amostra mínima. */
const filler = (count: number): string[] => Array.from({ length: count }, (_, index) => `x${index}a`);

/** O hit do ano de um perfil com as mensagens informadas, um repositório por lista. */
const hitOf = (...repositories: string[][]) =>
  measuredVibecodeOf(repositories.map((messages, index) => sampled(`octocat/repo-${index}`, messages))).topCommitWord;

describe("hit do ano", () => {
  it("é a palavra que aparece no título de mais commits, somando os repositórios e sem diferenciar maiúsculas", () => {
    const hit = hitOf(
      [...repeat(6, "fix: corrige login"), ...repeat(4, "Fix typo"), ...filler(10)],
      [...repeat(3, "FIX build"), ...repeat(7, "ajusta testes")],
    );

    expect(hit).toEqual({ word: "fix", commits: 13 });
  });

  it("conta cada commit uma vez, mesmo com a palavra repetida no título", () => {
    expect(hitOf([...repeat(5, "wip wip wip"), ...filler(15)])).toEqual({ word: "wip", commits: 5 });
  });

  it("só olha o título: corpo e trailers ficam de fora", () => {
    const withBody = "ajustes\n\nclaude claude\n\nCo-Authored-By: Claude <noreply@anthropic.com>";

    expect(hitOf([...repeat(20, withBody)])).toEqual({ word: "ajustes", commits: 20 });
  });

  it("ignora artigos, preposições e palavras de até duas letras", () => {
    const hit = hitOf([...repeat(15, "add the fix for a bug in ci"), ...repeat(5, "ajusta o fluxo de login para o ci")]);

    expect(hit).toEqual({ word: "add", commits: 15 });
  });

  it("ignora os títulos que o Git e o GitHub escrevem sozinhos", () => {
    const hit = hitOf([
      ...repeat(10, "Merge pull request #12 from octocat/feature"),
      ...repeat(5, "Merge branch 'main' into feature"),
      ...repeat(5, 'Revert "Adiciona cache"'),
      ...repeat(5, "refactor cache"),
      ...filler(5),
    ]);

    expect(hit).toEqual({ word: "cache", commits: 5 });
  });

  it("no empate fica com a primeira em ordem alfabética, sempre a mesma", () => {
    expect(hitOf([...repeat(20, "zera fila antiga")])).toEqual({ word: "antiga", commits: 20 });
  });

  it("aceita palavras com acento e com dígitos", () => {
    expect(hitOf([...repeat(20, "migração oauth2")])).toEqual({ word: "migração", commits: 20 });
    expect(hitOf([...repeat(20, "oauth2")])).toEqual({ word: "oauth2", commits: 20 });
  });

  it("sai vazio quando nenhuma palavra chega a cinco commits", () => {
    expect(hitOf([...repeat(4, "fix login"), ...filler(16)])).toBeNull();
    expect(hitOf(filler(20))).toBeNull();
  });
});
