import { normalizeUsername } from "./username";

/** Único ano aceito no lançamento. O ano é parâmetro em todas as camadas. */
export const SUPPORTED_YEAR = 2026;

/** Endereço canônico da retrospectiva de um username em um ano. */
export function retrospectivePath(username: string, year: number): string {
  return `/${year}/${encodeURIComponent(normalizeUsername(username))}`;
}

/** Endereço público do site. Links compartilhados e a pré-visualização social apontam sempre para cá. */
export const SITE_ORIGIN = "https://gitrospectiva.vercel.app";

/** Endereço completo da retrospectiva, para colar em um post. */
export function retrospectiveUrl(username: string, year: number): string {
  return `${SITE_ORIGIN}${retrospectivePath(username, year)}`;
}

/** Imagem do card-resumo (PNG) de um username em um ano: a mesma na pré-visualização social e no download. */
export function cardImagePath(username: string, year: number): string {
  return `${retrospectivePath(username, year)}/card.png`;
}

/** Tamanho do card em pixels, na proporção que o X e o LinkedIn usam na pré-visualização de links. */
export const CARD_SIZE = { width: 1200, height: 630 };

/** Decodifica um segmento da URL; o que não for decodificável segue como veio (e falha na validação do username). */
export function decodeSegment(segment: string): string {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
}
