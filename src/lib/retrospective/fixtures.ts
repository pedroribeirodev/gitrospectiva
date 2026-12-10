import type {
  RawCalendarDay,
  RawProfileData,
  RawRepositoryContribution,
  RawRepositoryLanguage,
  RawSampledRepository,
} from "./types";

/**
 * Perfis inventados para ver no navegador, em desenvolvimento, os casos-limite
 * que são difíceis de achar em perfis reais. Abra `/2026/_fixture-<nome>`.
 * Um login real do GitHub nunca começa com "_", então não há colisão.
 */
export const FIXTURE_PREFIX = "_fixture-";

const DAY_MS = 86_400_000;

/** Calendário do ano inteiro; `countOf` recebe a posição do dia no ano, a partir de 0. */
function calendar(year: number, countOf: (dayOfYear: number) => number): RawCalendarDay[] {
  const days: RawCalendarDay[] = [];
  for (let time = Date.UTC(year, 0, 1), index = 0; time < Date.UTC(year + 1, 0, 1); time += DAY_MS, index++) {
    days.push({ date: new Date(time).toISOString().slice(0, 10), count: countOf(index) });
  }
  return days;
}

/** Ano movimentado e irregular, sem aleatoriedade: o mesmo desenho a cada carregamento. */
const busyDay = (dayOfYear: number): number => ((dayOfYear * 7) % 11 < 4 ? 0 : (dayOfYear * 13) % 9);

/** Ano de poucas contribuições espalhadas. */
const quietDay = (dayOfYear: number): number => (dayOfYear % 17 === 0 ? 1 + (dayOfYear % 3) : 0);

const language = (name: string, color: string | null, size: number): RawRepositoryLanguage => ({ name, color, size });

const commitsIn = (
  nameWithOwner: string,
  contributions: number,
  languages: RawRepositoryLanguage[] = [],
): RawRepositoryContribution => ({ nameWithOwner, type: "commits", contributions, languages });

/** Trailers de coautoria das ferramentas usadas nas amostras inventadas. */
const TRAILERS = {
  claude: "Co-Authored-By: Claude <noreply@anthropic.com>",
  copilot: "Co-authored-by: Copilot <175728472+Copilot@users.noreply.github.com>",
  cursor: "Co-authored-by: Cursor <cursoragent@cursor.com>",
  codex: "Co-authored-by: Codex <noreply@openai.com>",
  aider: "Co-authored-by: aider (gpt-4o) <noreply@aider.chat>",
};

/** Horas locais (fuso de Brasília) dos commits de fixture, em ciclo: pico às 22h, com a tarde em segundo lugar. */
const COMMIT_HOURS = [22, 14, 22, 23, 10, 22, 15, 21, 22, 0, 14, 22, 9, 23, 16];

/** Datas de um commit escrito na hora local informada, como o cliente as devolve: autoria em UTC e commit com o fuso do autor. */
function commitDates(localHour: number): { authoredAt: string; committedAtByAuthor: string } {
  const hour = String(localHour).padStart(2, "0");
  const committedAtByAuthor = `2026-03-14T${hour}:20:00-03:00`;
  return { authoredAt: new Date(committedAtByAuthor).toISOString(), committedAtByAuthor };
}

/**
 * Repositório amostrado com `count` commits por trailer informado (`null` é commit sem coautoria).
 * Com `mergedOnGitHub`, os commits entraram por merge no site e não trazem o fuso do autor.
 */
type SampleOptions = { rootEntries?: string[]; mergedOnGitHub?: boolean };

const sampleOf = (
  nameWithOwner: string,
  commitsByTrailer: [trailer: string | null, count: number][],
  { rootEntries = ["README.md", "src"], mergedOnGitHub = false }: SampleOptions = {},
): RawSampledRepository => ({
  nameWithOwner,
  rootEntries,
  commits: commitsByTrailer
    .flatMap(([trailer, count]) => Array.from({ length: count }, () => trailer))
    .map((trailer, index) => {
      const dates = commitDates(COMMIT_HOURS[index % COMMIT_HOURS.length]!);
      return {
        message: trailer ? `Ajusta o fluxo de login\n\n${trailer}` : "Ajusta o fluxo de login",
        authoredAt: dates.authoredAt,
        committedAtByAuthor: mergedOnGitHub ? null : dates.committedAtByAuthor,
      };
    }),
});

function profile(login: string, name: string, year: number, overrides: Partial<RawProfileData>): RawProfileData {
  const days = overrides.calendar ?? calendar(year, quietDay);
  const total = days.reduce((sum, day) => sum + day.count, 0);
  return {
    login,
    name,
    avatarUrl: "https://avatars.githubusercontent.com/u/583231",
    totalContributions: total,
    contributionCounts: {
      commits: Math.round(total * 0.7),
      pullRequests: Math.round(total * 0.15),
      issues: Math.round(total * 0.05),
      reviews: Math.round(total * 0.1),
    },
    calendar: days,
    repositoryContributions: [],
    ownedRepositories: [],
    followers: 0,
    sampledRepositories: [],
    ...overrides,
  };
}

/** Cada fixture, pelo nome que vai na URL depois do prefixo. */
const FIXTURES: Record<string, (login: string, year: number) => RawProfileData> = {
  /** Tudo preenchido, com nomes longos e números grandes para forçar o layout. */
  cheio: (login, year) =>
    profile(login, "Maria Eduarda Albuquerque de Vasconcelos", year, {
      calendar: calendar(year, busyDay),
      repositoryContributions: [
        commitsIn("organizacao-de-nome-bem-comprido/plataforma-de-pagamentos-recorrentes", 1840, [
          language("TypeScript", "#3178c6", 900_000),
          language("PLpgSQL", "#336790", 120_000),
        ]),
        commitsIn(`${login}/caderno-de-experimentos`, 912, [language("Jupyter Notebook", "#DA5B0B", 4_000_000)]),
        commitsIn(`${login}/dotfiles`, 305, [language("Shell", "#89e051", 40_000), language("Lua", "#000080", 25_000)]),
        commitsIn(`${login}/blog`, 120, [language("Astro", "#ff5a03", 60_000), language("Linguagem Sem Cor", null, 9_000)]),
        commitsIn("rust-lang/rust", 4, [language("Rust", "#dea584", 90_000_000)]),
      ],
      ownedRepositories: [{ stars: 1_204_388 }, { stars: 512 }],
      followers: 2_345_678,
      sampledRepositories: [
        sampleOf("organizacao-de-nome-bem-comprido/plataforma-de-pagamentos-recorrentes", [
          [TRAILERS.claude, 58],
          [TRAILERS.cursor, 9],
          [TRAILERS.codex, 4],
          [TRAILERS.aider, 2],
          [null, 27],
        ]),
        sampleOf(
          `${login}/caderno-de-experimentos`,
          [
            [TRAILERS.claude, 61],
            [TRAILERS.copilot, 24],
            [null, 15],
          ],
          { rootEntries: ["AGENTS.md", "CLAUDE.md", ".cursor", ".cursorrules", ".windsurfrules", "GEMINI.md", ".clinerules"] },
        ),
        sampleOf(`${login}/dotfiles`, [[null, 100]]),
      ],
    }),

  /**
   * Alguma coautoria de IA, abaixo do limiar de vibe coder, com uma ferramenta só.
   * Os commits entraram por merge no site: sem fuso do autor, não há hora favorita.
   */
  dupla: (login, year) =>
    profile(login, "Dupla Dinâmica", year, {
      sampledRepositories: [
        sampleOf(
          `${login}/api`,
          [
            [TRAILERS.copilot, 14],
            [null, 66],
          ],
          { mergedOnGitHub: true },
        ),
      ],
    }),

  /**
   * Amostra suficiente, nenhum sinal de IA e nenhum hábito forte: a persona Artesão.
   * Os commits entram por merge no GitHub, sem fuso do autor, para a madrugada não virar o hábito forte.
   */
  artesanal: (login, year) =>
    profile(login, "Feito à Mão", year, {
      sampledRepositories: [sampleOf(`${login}/kernel`, [[null, 100]], { mergedOnGitHub: true })],
    }),

  /** A amostra de commits não pôde ser lida: Índice Vibecode sem dados, dizendo o motivo. */
  "sem-amostra": (login, year) => profile(login, "Sem Amostra", year, { sampledRepositories: null }),

  /** Nenhuma coautoria, mas com arquivo de instrução para agentes na raiz. */
  disfarcado: (login, year) =>
    profile(login, "Quem, Eu?", year, {
      sampledRepositories: [sampleOf(`${login}/site`, [[null, 45]], { rootEntries: ["README.md", "AGENTS.md"] })],
    }),

  /** Menos de três repositórios e uma linguagem só. Amostra pequena demais: Índice Vibecode sem dados. */
  "poucos-repos": (login, year) =>
    profile(login, "Poucos Repos", year, {
      repositoryContributions: [
        commitsIn(`${login}/tcc`, 31, [language("Python", "#3572A5", 50_000)]),
        commitsIn(`${login}/anotacoes`, 6),
      ],
      ownedRepositories: [{ stars: 1 }],
      followers: 1,
      sampledRepositories: [sampleOf(`${login}/tcc`, [[TRAILERS.claude, 12]])],
    }),

  /** Repositórios sem nenhuma linguagem detectada, e alcance só com seguidores. */
  "sem-linguagens": (login, year) =>
    profile(login, "Sem Linguagens", year, {
      repositoryContributions: [commitsIn(`${login}/receitas`, 22), commitsIn(`${login}/curriculo`, 9)],
      ownedRepositories: [{ stars: 0 }, { stars: 0 }],
      followers: 12,
    }),

  /** Sem estrelas e com seguidores na casa dos milhões: o número grande é o de seguidores. */
  "muitos-seguidores": (login, year) => profile(login, "Muitos Seguidores", year, { followers: 12_345_678 }),

  /** Ano com contribuições, mas sem repositório público, estrela ou seguidor: os três slides são pulados e o Índice Vibecode fica sem dados. */
  "sem-repos": (login, year) => profile(login, "Sem Repos Públicos", year, {}),

  /** Nenhuma contribuição no ano: da abertura direto para a persona Modo Avião. */
  "ano-vazio": (login, year) => profile(login, "Ano Vazio", year, { calendar: calendar(year, () => 0) }),

  /** Persona Coruja: mais da metade dos commits da amostra escritos de madrugada. */
  "persona-coruja": (login, year) =>
    profile(login, "Coruja da Silva", year, {
      sampledRepositories: [
        sampleOf(`${login}/api`, [
          [TRAILERS.copilot, 6],
          [null, 54],
        ]),
      ],
    }),

  /** Persona Maratonista de Streak: dois meses seguidos sem pular um dia. */
  "persona-maratonista": (login, year) =>
    profile(login, "Maratonista", year, {
      calendar: calendar(year, (dayOfYear) =>
        dayOfYear >= 100 && dayOfYear < 160 ? 1 + (dayOfYear % 4) : quietDay(dayOfYear),
      ),
    }),

  /** Persona Guerreiro de Fim de Semana: quase tudo no sábado e no domingo. */
  "persona-guerreiro": (login, year) =>
    profile(login, "Guerreiro", year, {
      calendar: calendar(year, (dayOfYear) => {
        const weekday = new Date(Date.UTC(year, 0, 1 + dayOfYear)).getUTCDay();
        if (weekday === 0 || weekday === 6) return dayOfYear % 3 === 0 ? 0 : 4;
        return weekday === 3 ? 1 : 0;
      }),
    }),

  /** Persona Revisor Implacável: mais reviews do que qualquer outra coisa. */
  "persona-revisor": (login, year) =>
    profile(login, "Revisor", year, {
      contributionCounts: { commits: 10, pullRequests: 4, issues: 2, reviews: 27 },
    }),

  /** Persona Poliglota: quatro linguagens com fatia relevante do ano, e uma quinta de passagem. */
  "persona-poliglota": (login, year) =>
    profile(login, "Poliglota", year, {
      repositoryContributions: [
        commitsIn(`${login}/api`, 90, [language("Go", "#00ADD8", 80_000)]),
        commitsIn(`${login}/app`, 80, [language("TypeScript", "#3178c6", 70_000), language("CSS", "#663399", 30_000)]),
        commitsIn(`${login}/cli`, 70, [language("Rust", "#dea584", 50_000)]),
        commitsIn(`${login}/notebooks`, 60, [language("Python", "#3572A5", 40_000)]),
      ],
    }),
};

/** Nomes de todas as fixtures, para quem precisa percorrê-las (os testes de navegador). */
export const fixtureNames = Object.keys(FIXTURES);

/** Dados brutos da fixture com esse username, ou `null` quando o nome não existe. */
export function fixtureProfile(username: string, year: number): RawProfileData | null {
  if (!username.startsWith(FIXTURE_PREFIX)) return null;
  return FIXTURES[username.slice(FIXTURE_PREFIX.length)]?.(username, year) ?? null;
}
