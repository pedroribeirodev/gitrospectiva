/**
 * Todos os textos da interface, separados dos componentes.
 * Regra editorial: o humor zoa hábitos, nunca competência.
 */
export const texts = {
  site: {
    name: "Gitrospectiva",
    title: (year: number) => `Gitrospectiva ${year} — seu ano no GitHub em stories`,
    description: (year: number) =>
      `Digite um username do GitHub e veja a retrospectiva de ${year} em stories, com persona de dev e Índice Vibecode. Sem login.`,
    retrospectiveTitle: (username: string, year: number) => `@${username} em ${year} — Gitrospectiva`,
  },
  home: {
    eyebrow: (year: number) => `Retrospectiva ${year}`,
    headline: "Seu ano no GitHub, contado em stories.",
    pitch: (year: number) =>
      `Digite um username e descubra que tipo de dev você foi em ${year}. Sem login, sem instalar nada.`,
    footnote: "Só dados públicos. Funciona com qualquer perfil de pessoa.",
  },
  form: {
    label: "Username do GitHub",
    placeholder: "seu-username",
    submit: "Ver retrospectiva",
    submitting: "Buscando commits…",
    invalid: "Isso não parece um username do GitHub. Só letras, números e hífen.",
  },
  loading: "Contando seus quadradinhos verdes…",
  opening: {
    eyebrow: (year: number) => `Gitrospectiva ${year}`,
    greeting: "Esse foi o ano de",
    contributions: (total: number) => (total === 1 ? "contribuição" : "contribuições"),
    inYear: (year: number) => `em ${year}`,
    ownCta: "Quero ver a minha",
  },
  errors: {
    notFound: {
      emoji: "🔍",
      title: "404: dev não encontrado",
      body: (username: string) =>
        `Procuramos por “${username}” em todo o GitHub e nada. Será que foi um typo? Acontece nos melhores commits.`,
    },
    organization: {
      emoji: "🏢",
      title: "Isso é uma organização",
      body: (username: string) =>
        `“${username}” é uma organização, e a Gitrospectiva funciona só para perfis de pessoas. CNPJ não ganha retrospectiva. Tenta com o username de alguém do time.`,
    },
    unavailable: {
      emoji: "🔧",
      title: "O GitHub pediu um café",
      body: "Não conseguimos falar com o GitHub agora, ou esgotamos nosso limite de requisições. Não é você, somos nós. Tenta de novo daqui a pouco.",
    },
    pageNotFound: {
      emoji: "🧭",
      title: "Essa página não existe",
      body: "Esse endereço não leva a lugar nenhum, tipo branch esquecida. Mas já que você está aqui, digita um username.",
    },
    tryAnother: "Tentar outro username",
    retry: "Tentar de novo",
  },
} as const;

export function formatNumber(value: number): string {
  return new Intl.NumberFormat("pt-BR").format(value);
}
