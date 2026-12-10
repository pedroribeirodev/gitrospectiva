/**
 * Endereços de intent de post das redes: abrem a tela de publicação da própria
 * rede, já preenchida. Não há integração de API com elas.
 */

/** Tela de novo post do X com o texto pronto (o link vai dentro do texto). */
export function xPostUrl(text: string): string {
  return `https://x.com/intent/post?text=${encodeURIComponent(text)}`;
}

/** Tela de compartilhamento do LinkedIn. Ele só aceita o link; o texto vem da pré-visualização da página. */
export function linkedInShareUrl(url: string): string {
  return `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;
}
