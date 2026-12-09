import "server-only";
import type { RawProfileData } from "@/lib/retrospective/types";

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

const PROFILE_QUERY = /* GraphQL */ `
  query Profile($login: String!, $from: DateTime!, $to: DateTime!) {
    repositoryOwner(login: $login) {
      __typename
      ... on User {
        login
        name
        avatarUrl(size: 400)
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
        }
      }
    }
  }
`;

type ProfileQueryResponse = {
  data?: {
    repositoryOwner:
      | {
          __typename: "User";
          login: string;
          name: string | null;
          avatarUrl: string;
          contributionsCollection: {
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
    },
  };
}
