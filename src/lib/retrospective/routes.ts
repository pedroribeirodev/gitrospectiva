import { normalizeUsername } from "./username";

/** Único ano aceito no lançamento. O ano é parâmetro em todas as camadas. */
export const SUPPORTED_YEAR = 2026;

/** Endereço canônico da retrospectiva de um username em um ano. */
export function retrospectivePath(username: string, year: number): string {
  return `/${year}/${encodeURIComponent(normalizeUsername(username))}`;
}

/** Só o que parece um ano é tratado como retrospectiva; o resto é página inexistente. */
export function looksLikeYear(segment: string): boolean {
  return /^\d{4}$/.test(segment);
}

/**
 * Para onde um endereço de retrospectiva deve ser redirecionado, a partir dos
 * segmentos crus da URL, ou `null` quando ele já é o canônico (ou nem é uma
 * retrospectiva). Qualquer variação (ano não suportado, maiúsculas ou "@" no
 * username) vai para o endereço canônico; sem username, para a página inicial.
 */
export function canonicalRedirect(year: string, rawUsername: string): string | null {
  if (!looksLikeYear(year)) return null;

  const decoded = decodeSegment(rawUsername);
  const username = normalizeUsername(decoded);
  if (year === String(SUPPORTED_YEAR) && decoded === username) return null;

  return username ? retrospectivePath(username, SUPPORTED_YEAR) : "/";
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

/** Parâmetro que pede a imagem do card como arquivo para baixar, em vez de imagem para exibir. */
export const CARD_DOWNLOAD_PARAM = "download";

/** A imagem do card como anexo: o endereço do botão de download. */
export function cardDownloadPath(username: string, year: number): string {
  return `${cardImagePath(username, year)}?${CARD_DOWNLOAD_PARAM}`;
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
