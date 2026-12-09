/** Formata um número inteiro no padrão brasileiro (1.234). */
export function formatNumber(value: number): string {
  return new Intl.NumberFormat("pt-BR").format(value);
}
