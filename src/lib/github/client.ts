import "server-only";
import type {
  ContributionType,
  RawProfileData,
  RawRepositoryContribution,
  RawSampledRepository,
} from "@/lib/retrospective/types";

export type GitHubProfileResult =
  | { kind: "ok"; raw: RawProfileData }
  | { kind: "not_found" }
  | { kind: "organization" };

/** A API do GitHub falhou, recusou o token ou estourou o limite de requisições. */
export class GitHubApiError extends Error {
  /** O limite de requisições do token estourou: insistir agora só piora. */
  readonly rateLimited: boolean;

  constructor(message: string, options?: ErrorOptions & { rateLimited?: boolean }) {
    super(message, options);
    this.name = "GitHubApiError";
    this.rateLimited = options?.rateLimited ?? false;
  }
}

const GITHUB_GRAPHQL_URL = "https://api.github.com/graphql";
const REQUEST_TIMEOUT_MS = 10_000;

/** Repositórios lidos em cada lista de contribuições por repositório (o máximo da API é 100). */
const REPOSITORIES_PER_CONTRIBUTION_TYPE_LIMIT = 50;
/** As estrelas são somadas sobre os repositórios próprios mais estrelados. */
const STARRED_REPOSITORIES_LIMIT = 100;

/** Linguagens lidas por repositório, das de maior volume de código para as de menor. */
const LANGUAGES_PER_REPOSITORY_LIMIT = 10;

/** Repositórios públicos, os de mais commits no ano, de onde sai a amostra de commits. */
const SAMPLED_REPOSITORIES_LIMIT = 5;
/** Commits do autor lidos por repositório amostrado (o máximo da API por página é 100). */
const SAMPLED_COMMITS_PER_REPOSITORY_LIMIT = 100;

/** Custo da consulta em pontos do limite da API GraphQL (5.000 por hora por token). */
const RATE_LIMIT_SELECTION = "rateLimit { cost remaining }";

/** Campo da API que lista, para cada tipo de contribuição, as contribuições do ano por repositório. */
const CONTRIBUTIONS_BY_REPOSITORY_FIELDS = {
  commits: "commitContributionsByRepository",
  pullRequests: "pullRequestContributionsByRepository",
  issues: "issueContributionsByRepository",
  reviews: "pullRequestReviewContributionsByRepository",
} as const satisfies Record<ContributionType, string>;

const CONTRIBUTION_TYPES = Object.keys(CONTRIBUTIONS_BY_REPOSITORY_FIELDS) as ContributionType[];

type ContributionsByRepositoryField = (typeof CONTRIBUTIONS_BY_REPOSITORY_FIELDS)[ContributionType];

const CONTRIBUTIONS_BY_REPOSITORY_SELECTION = Object.values(CONTRIBUTIONS_BY_REPOSITORY_FIELDS)
  .map(
    (field) => `
          ${field}(maxRepositories: ${REPOSITORIES_PER_CONTRIBUTION_TYPE_LIMIT}) {
            repository {
              ...ContributedRepository
            }
            contributions {
              totalCount
            }
          }`,
  )
  .join("");

const PROFILE_QUERY = /* GraphQL */ `
  query Profile($login: String!, $from: DateTime!, $to: DateTime!) {
    ${RATE_LIMIT_SELECTION}
    repositoryOwner(login: $login) {
      __typename
      ... on User {
        id
        login
        name
        avatarUrl(size: 400)
        followers {
          totalCount
        }
        repositories(
          first: ${STARRED_REPOSITORIES_LIMIT}
          ownerAffiliations: OWNER
          isFork: false
          privacy: PUBLIC
          orderBy: { field: STARGAZERS, direction: DESC }
        ) {
          nodes {
            stargazerCount
          }
        }
        contributionsCollection(from: $from, to: $to) {
          totalCommitContributions
          totalPullRequestContributions
          totalIssueContributions
          totalPullRequestReviewContributions
          contributionCalendar {
            totalContributions
            weeks {
              contributionDays {
                date
                contributionCount
              }
            }
          }
${CONTRIBUTIONS_BY_REPOSITORY_SELECTION}
        }
      }
    }
  }

  fragment ContributedRepository on Repository {
    nameWithOwner
    isPrivate
    languages(first: ${LANGUAGES_PER_REPOSITORY_LIMIT}, orderBy: { field: SIZE, direction: DESC }) {
      edges {
        size
        node {
          name
          color
        }
      }
    }
  }
`;

type ContributionsByRepository =
  | {
      repository: {
        nameWithOwner: string;
        isPrivate: boolean;
        languages: { edges: ({ size: number; node: { name: string; color: string | null } } | null)[] | null } | null;
      };
      contributions: { totalCount: number };
    }[]
  | null;

/** Quanto a consulta custou e quanto resta do limite de pontos da hora. */
type RateLimit = { cost: number; remaining: number } | null;

/** Envelope de qualquer resposta da API GraphQL: dados, erros, ou os dois quando a falha é parcial. */
type GraphQLResponse<Data> = {
  data?: Data | null;
  errors?: { type?: string; message: string }[];
};

/** Dados devolvidos pela consulta do perfil. */
type ProfileQueryData = {
  rateLimit?: RateLimit;
  repositoryOwner:
    | {
        __typename: "User";
        id: string;
        login: string;
        name: string | null;
        avatarUrl: string;
        followers: { totalCount: number } | null;
        repositories: { nodes: ({ stargazerCount: number } | null)[] | null } | null;
        contributionsCollection: Record<ContributionsByRepositoryField, ContributionsByRepository> & {
          totalCommitContributions: number;
          totalPullRequestContributions: number;
          totalIssueContributions: number;
          totalPullRequestReviewContributions: number;
          contributionCalendar: {
            totalContributions: number;
            weeks: { contributionDays: { date: string; contributionCount: number }[] }[];
          };
        };
      }
    | { __typename: "Organization" }
    | null;
};

/**
 * Commit da amostra como a API o devolve. `authoredDate` vem sempre em UTC; só
 * a data do committer (`GitTimestamp`) preserva o fuso em que o commit foi feito.
 */
type SampledCommitNode = {
  message: string;
  authoredDate: string;
  committer: { date: string | null; user: { id: string } | null } | null;
};

/** Um alias `r0`, `r1`… por repositório amostrado. `null` quando o repositório sumiu ou a API falhou só nele. */
type CommitSamplesQueryData = { rateLimit?: RateLimit } & Record<
  string,
  | {
      root: { entries?: { name: string }[] | null } | null;
      defaultBranchRef: {
        target: { history?: { nodes: (SampledCommitNode | null)[] | null } | null } | null;
      } | null;
    }
  | null
  | undefined
>;

/** Consulta que traz, de cada repositório, os arquivos da raiz e os commits do autor no período. */
function commitSamplesQuery(repositoryCount: number): string {
  const indexes = Array.from({ length: repositoryCount }, (_, index) => index);
  return /* GraphQL */ `
  query CommitSamples(
    $authorId: ID!
    $since: GitTimestamp!
    $until: GitTimestamp!
    ${indexes.map((index) => `$owner${index}: String!, $name${index}: String!`).join("\n    ")}
  ) {
    ${RATE_LIMIT_SELECTION}
    ${indexes
      .map((index) => `r${index}: repository(owner: $owner${index}, name: $name${index}) { ...SampledRepository }`)
      .join("\n    ")}
  }

  fragment SampledRepository on Repository {
    root: object(expression: "HEAD:") {
      ... on Tree {
        entries {
          name
        }
      }
    }
    defaultBranchRef {
      target {
        ... on Commit {
          history(
            first: ${SAMPLED_COMMITS_PER_REPOSITORY_LIMIT}
            author: { id: $authorId }
            since: $since
            until: $until
          ) {
            nodes {
              message
              authoredDate
              committer {
                date
                user {
                  id
                }
              }
            }
          }
        }
      }
    }
  }
`;
}

/**
 * Contribuições por repositório de um dos tipos. Repositórios privados ficam de
 * fora mesmo que o token os enxergue: a retrospectiva é uma página pública.
 */
function toRepositoryContributions(
  type: ContributionType,
  list: ContributionsByRepository,
): RawRepositoryContribution[] {
  return (list ?? [])
    .filter(({ repository }) => !repository.isPrivate)
    .map(({ repository, contributions }) => ({
      nameWithOwner: repository.nameWithOwner,
      type,
      contributions: contributions.totalCount,
      languages: (repository.languages?.edges ?? []).flatMap((edge) =>
        edge ? [{ name: edge.node.name, color: edge.node.color, size: edge.size }] : [],
      ),
    }));
}

/** Em desenvolvimento, o custo de cada consulta vai para o log do servidor. */
const IS_DEVELOPMENT = process.env.NODE_ENV === "development";

/**
 * Faz uma consulta à API GraphQL. Lança `GitHubApiError` quando não há resposta
 * utilizável; erros parciais (com `data`) ficam para quem chamou decidir.
 */
async function requestGraphQL<Data extends { rateLimit?: RateLimit }>(
  token: string,
  name: string,
  query: string,
  variables: Record<string, string>,
): Promise<GraphQLResponse<Data>> {
  let response: Response;
  try {
    response = await fetch(GITHUB_GRAPHQL_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        "User-Agent": "gitrospectiva",
      },
      body: JSON.stringify({ query, variables }),
      cache: "no-store",
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch (cause) {
    throw new GitHubApiError("Não foi possível falar com a API do GitHub.", { cause });
  }

  if (!response.ok) {
    // Um 403 também pode ser token sem permissão; só é falta de cota quando a API diz que ela acabou.
    const quotaExhausted = response.headers.get("x-ratelimit-remaining") === "0" || response.headers.has("retry-after");
    throw new GitHubApiError(`A API do GitHub respondeu com status ${response.status}.`, {
      rateLimited: response.status === 429 || (response.status === 403 && quotaExhausted),
    });
  }

  let payload: GraphQLResponse<Data>;
  try {
    payload = (await response.json()) as GraphQLResponse<Data>;
  } catch (cause) {
    throw new GitHubApiError("A API do GitHub devolveu uma resposta ilegível.", { cause });
  }
  if (payload.errors?.some((error) => error.type === "RATE_LIMITED")) {
    throw new GitHubApiError("O limite de requisições da API do GitHub estourou.", { rateLimited: true });
  }

  const rateLimit = payload.data?.rateLimit;
  if (IS_DEVELOPMENT && rateLimit) {
    console.info(`[gitrospectiva] ${name}: custo ${rateLimit.cost}, restam ${rateLimit.remaining} pontos na hora.`);
  }
  return payload;
}

/** Os erros de uma resposta em uma linha, para mensagens de log e de exceção. */
const describeErrors = (errors: GraphQLResponse<unknown>["errors"]): string =>
  errors?.map((error) => error.type ?? error.message).join(", ") || "resposta sem dados";

/**
 * Amostra de commits do autor no período, nos repositórios informados.
 *
 * A amostra é acessória: se a consulta falhar ou demorar demais (pode acontecer
 * em repositórios de histórico gigante), devolve `null`, a retrospectiva sai
 * sem ela e o Índice Vibecode diz que não conseguiu ler os commits. Quando a
 * falha atinge só parte dos repositórios, vale o que foi lido. Só o
 * estouro do limite de requisições é propagado, para que a falta de cota
 * derrube a retrospectiva inteira em vez de ir para o cache.
 */
async function fetchSampledRepositories(
  token: string,
  authorId: string,
  repositories: string[],
  period: { from: string; to: string },
): Promise<RawSampledRepository[] | null> {
  if (repositories.length === 0) return [];

  const variables: Record<string, string> = { authorId, since: period.from, until: period.to };
  repositories.forEach((nameWithOwner, index) => {
    const separator = nameWithOwner.indexOf("/");
    variables[`owner${index}`] = nameWithOwner.slice(0, separator);
    variables[`name${index}`] = nameWithOwner.slice(separator + 1);
  });

  let payload: GraphQLResponse<CommitSamplesQueryData>;
  try {
    payload = await requestGraphQL<CommitSamplesQueryData>(
      token,
      "amostra de commits",
      commitSamplesQuery(repositories.length),
      variables,
    );
  } catch (error) {
    if (!(error instanceof GitHubApiError) || error.rateLimited) throw error;
    console.warn(`[gitrospectiva] Sem amostra de commits: ${error.message}`, error.cause ?? "");
    return null;
  }
  if (payload.errors?.length) {
    console.warn(`[gitrospectiva] Amostra de commits incompleta: ${describeErrors(payload.errors)}.`);
  }

  const data = payload.data;
  if (!data) return null;
  const sampled = repositories.flatMap((nameWithOwner, index) => {
    const repository = data[`r${index}`];
    if (!repository) return [];
    return [
      {
        nameWithOwner,
        rootEntries: (repository.root?.entries ?? []).map((entry) => entry.name),
        commits: (repository.defaultBranchRef?.target?.history?.nodes ?? []).flatMap((commit) =>
          commit
            ? [
                {
                  message: commit.message,
                  authoredAt: commit.authoredDate,
                  // O fuso do committer só vale como fuso do autor quando os dois são a mesma pessoa.
                  committedAtByAuthor: commit.committer?.user?.id === authorId ? commit.committer.date : null,
                },
              ]
            : [],
        ),
      },
    ];
  });
  // Erros e nenhum repositório lido: a amostra falhou, o que é diferente de não haver commits.
  return payload.errors?.length && sampled.length === 0 ? null : sampled;
}

/** Os repositórios públicos com mais commits no ano, do maior para o menor: é deles que sai a amostra. */
function repositoriesToSample(commitsByRepository: ContributionsByRepository): string[] {
  return (commitsByRepository ?? [])
    .filter(({ repository, contributions }) => !repository.isPrivate && contributions.totalCount > 0)
    .sort((a, b) => b.contributions.totalCount - a.contributions.totalCount)
    .slice(0, SAMPLED_REPOSITORIES_LIMIT)
    .map(({ repository }) => repository.nameWithOwner);
}

/**
 * Única parte da aplicação que fala com a API do GitHub.
 * Devolve os dados brutos do perfil no ano, ou diz por que não há retrospectiva.
 * Lança `GitHubApiError` quando a API falha ou o limite de requisições estoura.
 *
 * Custa duas requisições por perfil: a do perfil e a da amostra de commits
 * (que depende do id do usuário e dos repositórios vindos da primeira).
 */
export async function fetchRawProfileData(username: string, year: number): Promise<GitHubProfileResult> {
  const token = process.env.GITHUB_TOKEN;
  if (!token) {
    throw new GitHubApiError("GITHUB_TOKEN não está configurado no servidor.");
  }

  const period = { from: `${year}-01-01T00:00:00Z`, to: `${year}-12-31T23:59:59Z` };
  const payload = await requestGraphQL<ProfileQueryData>(token, "perfil", PROFILE_QUERY, {
    login: username,
    ...period,
  });
  if (payload.errors?.length || !payload.data) {
    throw new GitHubApiError(`A API do GitHub devolveu erro: ${describeErrors(payload.errors)}.`);
  }

  const owner = payload.data.repositoryOwner;
  if (!owner) return { kind: "not_found" };
  if (owner.__typename !== "User") return { kind: "organization" };

  const collection = owner.contributionsCollection;
  const totalContributions = collection?.contributionCalendar?.totalContributions;
  const weeks = collection?.contributionCalendar?.weeks;
  if (typeof totalContributions !== "number" || !Array.isArray(weeks)) {
    throw new GitHubApiError("A API do GitHub devolveu um perfil em formato inesperado.");
  }

  const sampledRepositories = await fetchSampledRepositories(
    token,
    owner.id,
    repositoriesToSample(collection.commitContributionsByRepository),
    period,
  );

  return {
    kind: "ok",
    raw: {
      login: owner.login,
      name: owner.name,
      avatarUrl: owner.avatarUrl,
      totalContributions,
      contributionCounts: {
        commits: collection.totalCommitContributions ?? 0,
        pullRequests: collection.totalPullRequestContributions ?? 0,
        issues: collection.totalIssueContributions ?? 0,
        reviews: collection.totalPullRequestReviewContributions ?? 0,
      },
      calendar: weeks.flatMap((week) =>
        (week.contributionDays ?? []).map((day) => ({ date: day.date, count: day.contributionCount })),
      ),
      repositoryContributions: CONTRIBUTION_TYPES.flatMap((type) =>
        toRepositoryContributions(type, collection[CONTRIBUTIONS_BY_REPOSITORY_FIELDS[type]]),
      ),
      ownedRepositories: (owner.repositories?.nodes ?? []).flatMap((repository) =>
        repository ? [{ stars: repository.stargazerCount }] : [],
      ),
      followers: owner.followers?.totalCount ?? 0,
      sampledRepositories,
    },
  };
}
