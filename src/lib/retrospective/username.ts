/** Único ano aceito no lançamento. O ano já é parâmetro em todas as camadas. */
export const SUPPORTED_YEAR = 2026;

/**
 * Formato permissivo de propósito: logins antigos e contas gerenciadas fogem da
 * regra atual do GitHub (hífen duplo, hífen no fim, "_"). Quem decide se o
 * perfil existe é a API; aqui só barramos o que nunca poderia ser um login.
 */
const GITHUB_LOGIN = /^[a-z\d_-]{1,39}$/;

/**
 * Normaliza o que a pessoa digitou (ou o que veio na URL) para a forma usada
 * na URL e na chave de cache: sem espaços, sem "@" e em minúsculas.
 */
export function normalizeUsername(input: string): string {
  return input
    .trim()
    .replace(/^(?:https?:\/\/)?(?:www\.)?github\.com\//i, "")
    .replace(/^@/, "")
    .replace(/\/+$/, "")
    .toLowerCase();
}

/** Diz se um username já normalizado tem o formato de um login do GitHub. */
export function isValidUsername(username: string): boolean {
  return GITHUB_LOGIN.test(username);
}

export function retrospectivePath(username: string, year: number = SUPPORTED_YEAR): string {
  return `/${year}/${encodeURIComponent(normalizeUsername(username))}`;
}
