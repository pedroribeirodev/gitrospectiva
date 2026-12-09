import "server-only";
import type { RawProfileData, RawRepositoryContribution } from "@/lib/retrospective/types";

export type GitHubProfileResult =
  | { kind: "ok"; raw: RawProfileData }
  | { kind: "not_found" }
  | { kind: "organization" };

/** A API do GitHub falhou, recusou o token ou estourou o limite de requisições. */
export class GitHubApiError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = "GitHubApiError";
  }
}

const GITHUB_GRAPHQL_URL = "https://api.github.com/graphql";
const REQUEST_TIMEOUT_MS = 10_000;

/** Repositórios lidos em cada lista de contribuições por repositório (o máximo da API é 100). */
const REPOSITORIES_PER_CONTRIBUTION_TYPE_LIMIT = 50;
/** As estrelas são somadas sobre os repositórios próprios mais estrelados. */
const STARRED_REPOSITORIES_LIMIT = 100;

const PROFILE_QUERY = /* GraphQL */ `
  query Profile($login: String!, $from: DateTime!, $to: DateTime!) {
    repositoryOwner(login: $login) {
      __typename
      ... on User {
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
          commitContributionsByRepository(maxRepositories: ${REPOSITORIES_PER_CONTRIBUTION_TYPE_LIMIT}) {
            repository {
              ...ContributedRepository
            }
            contributions {
              totalCount
            }
          }
          pullRequestContributionsByRepository(maxRepositories: ${REPOSITORIES_PER_CONTRIBUTION_TYPE_LIMIT}) {
            repository {
              ...ContributedRepository
            }
            contributions {
              totalCount
            }
          }
          issueContributionsByRepository(maxRepositories: ${REPOSITORIES_PER_CONTRIBUTION_TYPE_LIMIT}) {
            repository {
              ...ContributedRepository
            }
            contributions {
              totalCount
            }
          }
          pullRequestReviewContributionsByRepository(maxRepositories: ${REPOSITORIES_PER_CONTRIBUTION_TYPE_LIMIT}) {
            repository {
              ...ContributedRepository
            }
            contributions {
              totalCount
            }
          }
        }
      }
    }
  }

  fragment ContributedRepository on Repository {
    nameWithOwner
    isPrivate
    languages(first: 10, orderBy: { field: SIZE, direction: DESC }) {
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

type ProfileQueryResponse = {
  data?: {
    repositoryOwner:
      | {
          __typename: "User";
          login: string;
          name: string | null;
          avatarUrl: string;
          followers: { totalCount: number } | null;
          repositories: { nodes: ({ stargazerCount: number } | null)[] | null } | null;
          contributionsCollection: {
            commitContributionsByRepository: ContributionsByRepository;
            pullRequestContributionsByRepository: ContributionsByRepository;
            issueContributionsByRepository: ContributionsByRepository;
            pullRequestReviewContributionsByRepository: ContributionsByRepository;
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
  } | null;
  errors?: { type?: string; message: string }[];
};

/**
 * Contribuições por repositório de um dos tipos. Repositórios privados ficam de
 * fora mesmo que o token os enxergue: a retrospectiva é uma página pública.
 */
function toRepositoryContributions(list: ContributionsByRepository): RawRepositoryContribution[] {
  return (list ?? [])
    .filter(({ repository }) => !repository.isPrivate)
    .map(({ repository, contributions }) => ({
      nameWithOwner: repository.nameWithOwner,
      contributions: contributions.totalCount,
      languages: (repository.languages?.edges ?? []).flatMap((edge) =>
        edge ? [{ name: edge.node.name, color: edge.node.color, size: edge.size }] : [],
      ),
    }));
}

/**
 * Única parte da aplicação que fala com a API do GitHub.
 * Devolve os dados brutos do perfil no ano, ou diz por que não há retrospectiva.
 * Lança `GitHubApiError` quando a API falha ou o limite de requisições estoura.
 */
export async function fetchRawProfileData(username: string, year: number): Promise<GitHubProfileResult> {
  const token = process.env.GITHUB_TOKEN;
  if (!token) {
    throw new GitHubApiError("GITHUB_TOKEN não está configurado no servidor.");
  }

  let response: Response;
  try {
    response = await fetch(GITHUB_GRAPHQL_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        "User-Agent": "gitrospectiva",
      },
      body: JSON.stringify({
        query: PROFILE_QUERY,
        variables: {
          login: username,
          from: `${year}-01-01T00:00:00Z`,
          to: `${year}-12-31T23:59:59Z`,
        },
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch (cause) {
    throw new GitHubApiError("Não foi possível falar com a API do GitHub.", { cause });
  }

  if (!response.ok) {
    throw new GitHubApiError(`A API do GitHub respondeu com status ${response.status}.`);
  }

  let payload: ProfileQueryResponse;
  try {
    payload = (await response.json()) as ProfileQueryResponse;
  } catch (cause) {
    throw new GitHubApiError("A API do GitHub devolveu uma resposta ilegível.", { cause });
  }
  if (payload.errors?.length || !payload.data) {
    const reason = payload.errors?.map((error) => error.type ?? error.message).join(", ");
    throw new GitHubApiError(`A API do GitHub devolveu erro: ${reason ?? "resposta sem dados"}.`);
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
      repositoryContributions: [
        collection.commitContributionsByRepository,
        collection.pullRequestContributionsByRepository,
        collection.issueContributionsByRepository,
        collection.pullRequestReviewContributionsByRepository,
      ].flatMap(toRepositoryContributions),
      ownedRepositories: (owner.repositories?.nodes ?? []).flatMap((repository) =>
        repository ? [{ stars: repository.stargazerCount }] : [],
      ),
      followers: owner.followers?.totalCount ?? 0,
    },
  };
}
