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
 * Aumente quando o formato de `Retrospective` mudar e também quando mudar o
 * valor que um campo recebe para o mesmo perfil (um limiar, uma prioridade de
 * persona). É a única coisa que invalida o cache: a chave não depende do
 * código (ver `loadCached`), e sem o aumento o cache serve a resposta antiga
 * por 24 horas, inclusive depois de um deploy.
 */
const CACHE_VERSION = "v12";

/**
 * Respostas definitivas (retrospectiva, perfil inexistente, organização) ficam
 * em cache por 24 horas por par username e ano. Falhas da API lançam exceção e
 * por isso não são guardadas, assim como a retrospectiva que saiu sem a amostra
 * de commits (ver `UncacheableResult`).
 *
 * Usa `unstable_cache` em vez de `use cache` de propósito: o cache precisa
 * sobreviver a deploys, e as entradas de `use cache` não são reaproveitadas
 * entre eles (ver a doc de `unstable_cache` do Next 16).
 *
 * O `.bind(null)` não é enfeite. O `unstable_cache` põe o texto da função na
 * chave do cache, e esse texto é o código já minificado: a página e a rota do
 * card são empacotadas à parte, com nomes diferentes, e cada uma gravava e lia
 * sob a sua própria chave, consultando o GitHub duas vezes por perfil. O texto
 * de uma função vinculada é sempre o mesmo ("[native code]"), então as duas
 * rotas passam a dividir a entrada. A chave fica sendo só o que está na lista
 * abaixo mais os argumentos: quem invalida o cache é o `CACHE_VERSION`, e uma
 * mudança no código do construtor já não o invalida por acidente.
 */
const loadCached = unstable_cache(loadCacheable.bind(null), ["retrospective", CACHE_VERSION], {
  revalidate: CACHE_SECONDS,
});

/**
 * Carrega um resultado que vale para a requisição atual, mas não pode ir para
 * o cache. O `unstable_cache` guarda tudo o que a função devolve, então o
 * único jeito de entregar sem guardar é lançar e desembrulhar do lado de fora.
 */
class UncacheableResult extends Error {
  constructor(readonly result: RetrospectiveResult) {
    super("Resultado que não deve ser guardado no cache.");
    this.name = "UncacheableResult";
  }
}

/**
 * A amostra de commits não pôde ser lida: a retrospectiva saiu incompleta por
 * uma falha passageira. Nem ela nem o card dela devem ficar guardados em cache.
 */
export function isMissingCommitSample({ vibecode }: Retrospective): boolean {
  return vibecode.kind === "no_data" && vibecode.reason === "sample_unavailable";
}

/** Como `load`, mas recusa o cache para a retrospectiva incompleta, para que a próxima visita tente de novo. */
async function loadCacheable(username: string, year: number): Promise<RetrospectiveResult> {
  const result = await load(username, year);
  if (result.kind === "ok" && isMissingCommitSample(result.retrospective)) throw new UncacheableResult(result);
  return result;
}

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
    if (error instanceof UncacheableResult) return error.result;
    if (!(error instanceof GitHubApiError)) throw error;
    console.error(`[gitrospectiva] ${error.message}`, error.cause ?? "");
    return { kind: "unavailable" };
  }
});
