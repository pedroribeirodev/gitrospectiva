import { normalizeUsername } from "./username";

/** Único ano aceito no lançamento. O ano é parâmetro em todas as camadas. */
export const SUPPORTED_YEAR = 2026;

/** Endereço canônico da retrospectiva de um username em um ano. */
export function retrospectivePath(username: string, year: number): string {
  return `/${year}/${encodeURIComponent(normalizeUsername(username))}`;
}
