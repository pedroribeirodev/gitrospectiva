import "server-only";
import { cache } from "react";
import { unstable_cache } from "next/cache";
import { fetchRawProfileData, GitHubApiError } from "@/lib/github/client";
import { buildRetrospective } from "./build";
import { FIXTURE_PREFIX, fixtureProfile } from "./fixtures";
import type { Retrospective } from "./types";
import { isValidUsername, normalizeUsername } from "./username";

export type RetrospectiveResult =
  | { kind: "ok"; retrospective: Retrospective }
  | { kind: "not_found" }
  | { kind: "organization" }
  | { kind: "unavailable" };

const CACHE_SECONDS = 60 * 60 * 24;

/**
 * Aumente quando o formato de `Retrospective` mudar, para que um deploy novo
 * não sirva retrospectivas guardadas no formato antigo.
 */
const CACHE_VERSION = "v4";

/**
 * Respostas definitivas (retrospectiva, perfil inexistente, organização) ficam
 * em cache por 24 horas por par username e ano. Falhas da API lançam exceção e
 * por isso não são guardadas.
 *
 * Usa `unstable_cache` em vez de `use cache` de propósito: o cache precisa
 * sobreviver a deploys, e as entradas de `use cache` não são reaproveitadas
 * entre eles (ver a doc de `unstable_cache` do Next 16).
 */
const loadCached = unstable_cache(load, ["retrospective", CACHE_VERSION], { revalidate: CACHE_SECONDS });

/** Busca o perfil no GitHub e constrói a retrospectiva, sem cache. */
async function load(username: string, year: number): Promise<RetrospectiveResult> {
  const result = await fetchRawProfileData(username, year);
  if (result.kind !== "ok") return result;
  return { kind: "ok", retrospective: buildRetrospective(result.raw, year) };
}

/**
 * Em desenvolvimento não há cache, para que uma mudança no construtor ou no
 * cliente apareça no navegador na hora, e os perfis de fixture ficam disponíveis.
 */
const IS_DEVELOPMENT = process.env.NODE_ENV === "development";

/** Retrospectiva de um perfil de fixture: construída dos dados inventados, sem falar com o GitHub. */
function loadFixture(username: string, year: number): RetrospectiveResult {
  const raw = fixtureProfile(username, year);
  return raw ? { kind: "ok", retrospective: buildRetrospective(raw, year) } : { kind: "not_found" };
}

/**
 * Devolve a retrospectiva de um username em um ano, reaproveitando o cache em produção.
 * Dentro de uma mesma requisição a busca roda uma vez só, mesmo quando os
 * metadados e a página pedem o mesmo perfil.
 */
export const getRetrospective = cache(async (username: string, year: number): Promise<RetrospectiveResult> => {
  const normalized = normalizeUsername(username);
  if (!isValidUsername(normalized)) return { kind: "not_found" };

  if (IS_DEVELOPMENT && normalized.startsWith(FIXTURE_PREFIX)) return loadFixture(normalized, year);

  try {
    return await (IS_DEVELOPMENT ? load : loadCached)(normalized, year);
  } catch (error) {
    if (!(error instanceof GitHubApiError)) throw error;
    console.error(`[gitrospectiva] ${error.message}`, error.cause ?? "");
    return { kind: "unavailable" };
  }
});
