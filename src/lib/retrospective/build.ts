import type { RawProfileData, Retrospective } from "./types";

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
  };
}
