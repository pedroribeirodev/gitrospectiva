/**
 * Todos os textos da interface, separados dos componentes.
 * Regra editorial: o humor zoa hábitos, nunca competência.
 */
import { formatNumber } from "@/lib/format";
import type { ContributionType, VibecodeLevel } from "@/lib/retrospective/types";

const SITE_NAME = "Gitrospectiva";

const MONTHS = [
  "janeiro",
  "fevereiro",
  "março",
  "abril",
  "maio",
  "junho",
  "julho",
  "agosto",
  "setembro",
  "outubro",
  "novembro",
  "dezembro",
] as const;

/** Nome do mês: 1 é janeiro, 12 é dezembro. */
const monthName = (month: number): string => MONTHS[month - 1] ?? "";

/** "14 de março" a partir de uma data AAAA-MM-DD. */
const dayAndMonth = (date: string): string => `${Number(date.slice(8, 10))} de ${monthName(Number(date.slice(5, 7)))}`;

const contributionCount = (total: number): string =>
  `${formatNumber(total)} ${total === 1 ? "contribuição" : "contribuições"}`;

/** "42%" a partir de uma fração de 0 a 1; fatias que arredondariam para zero viram "<1%". */
const percent = (fraction: number): string => {
  const rounded = Math.round(fraction * 100);
  return rounded < 1 ? "<1%" : `${rounded}%`;
};

/** "1 commit", "24 commits". */
const commitCount = (commits: number): string => `${formatNumber(commits)} ${commits === 1 ? "commit" : "commits"}`;

/** "1 repositório", "5 repositórios". */
const repositoryCount = (repositories: number): string =>
  `${formatNumber(repositories)} ${repositories === 1 ? "repositório" : "repositórios"}`;

/** Leitura de cada nível do Índice Vibecode. O tom celebra o hábito, com ou sem IA. */
const VIBECODE_LEVELS: Record<VibecodeLevel, { title: string; quip: string }> = {
  vibe: {
    title: "Vibe coder com orgulho",
    quip: "Você dirige, a IA digita. Dupla que entrega não se desfaz.",
  },
  pair: {
    title: "Programação em dupla",
    quip: "A IA entrou em alguns commits, mas quem manda no teclado ainda é você.",
  },
  undercover: {
    title: "Zero coautoria. Será?",
    quip: "Nenhum commit assinado por IA, mas tem instrução para agente no seu repositório. A gente não viu nada.",
  },
  handmade: {
    // Só o que foi visto: a amostra tem limite, e uma ferramenta fora da lista assina sem ser reconhecida.
    title: "Não vimos IA assinando",
    quip: "Nenhuma coautoria de IA que a gente reconheça na amostra, nem instrução para agente à vista. Se foi tudo na mão, respeito. Se alguma ajudou, não deixou rastro que a gente saiba ler.",
  },
};

const CONTRIBUTION_TYPE_NAMES: Record<ContributionType, string> = {
  commits: "Commits",
  pullRequests: "Pull requests",
  issues: "Issues",
  reviews: "Reviews",
};

/** De domingo a sábado, na mesma ordem dos dias da semana da retrospectiva. */
const WEEKDAYS = [
  { name: "domingo", initial: "D", quip: "Domingo era dia de descanso. Você entendeu “dia de commit”." },
  { name: "segunda-feira", initial: "S", quip: "Segunda-feira e você já chega commitando. Suspeito, mas respeitamos." },
  { name: "terça-feira", initial: "T", quip: "A segunda já passou e a sexta ainda não distrai. Estratégico." },
  { name: "quarta-feira", initial: "Q", quip: "Bem no meio da semana. Nem ressaca de segunda, nem pressa de sexta." },
  { name: "quinta-feira", initial: "Q", quip: "Quinta é a nova sexta. Pelo menos nos seus commits." },
  { name: "sexta-feira", initial: "S", quip: "Commit na sexta todo mundo faz. O deploy a gente finge que não viu." },
  { name: "sábado", initial: "S", quip: "Sábado é dia de side project. O sofá que espere." },
] as const;

/** Leitura da hora favorita, por período do dia. Zoa o hábito, nunca o resultado. */
const hourQuip = (hour: number): string => {
  if (hour < 6) return "Madrugada adentro. O mundo dorme e você dá push.";
  if (hour < 12) return "Commit antes do almoço. Tem gente que acorda disposta mesmo.";
  if (hour < 18) return "Horário comercial, bonitinho. O RH agradece.";
  return "Depois do expediente é que o código rende. O jantar que espere.";
};

export const texts = {
  site: {
    name: SITE_NAME,
    title: (year: number) => `${SITE_NAME} ${year} — seu ano no GitHub em stories`,
    description: (year: number) =>
      `Digite um username do GitHub e veja a retrospectiva de ${year} em stories, com persona de dev e Índice Vibecode. Sem login.`,
    retrospectiveTitle: (username: string, year: number) => `@${username} em ${year} — ${SITE_NAME}`,
    pageTitle: (title: string) => `${title} — ${SITE_NAME}`,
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
    invalid: "Isso não parece um username do GitHub. Confere se não sobrou espaço ou caractere estranho.",
  },
  loading: "Contando seus quadradinhos verdes…",
  player: {
    eyebrow: (year: number) => `${SITE_NAME} ${year}`,
    ownCta: "Fazer a minha",
    previous: "Slide anterior",
    next: "Próximo slide",
    progress: (current: number, total: number) => `Slide ${current} de ${total}`,
  },
  opening: {
    greeting: "Esse foi o ano de",
    hint: "Toque na direita para começar",
    hintPointer: "Clique na direita ou use as setas do teclado",
    emptyYear: (year: number) => `Nenhuma contribuição pública em ${year}. Ano sabático também é ano.`,
  },
  total: {
    lead: (year: number) => `Em ${year} foram`,
    unit: (total: number) => (total === 1 ? "contribuição" : "contribuições"),
    quip: "Cada quadradinho verde conta. Até aquele “fix typo”.",
    breakdownTitle: "De onde veio tudo isso",
    other: (count: number) => `+ ${formatNumber(count)} entre repositórios criados e contribuições privadas`,
    typeName: (type: ContributionType) => CONTRIBUTION_TYPE_NAMES[type],
  },
  calendar: { monthName, dayAndMonth, contributionCount },
  heatmap: {
    title: "Seu ano em quadradinhos",
    monthShort: (month: number) => monthName(month).slice(0, 3),
    busiestMonthLabel: "Mês mais intenso",
    busiestDayLabel: "Dia mais intenso",
    quip: (month: number) => `O que rolou em ${monthName(month)}? Prazo, hiperfoco ou café demais?`,
    description: (year: number) => `Heatmap das contribuições de ${year}, mês a mês`,
  },
  rhythm: {
    streakLabel: "Maior sequência",
    streakUnit: (days: number) => (days === 1 ? "dia" : "dias seguidos"),
    streakRange: (start: string, end: string) =>
      start === end ? `em ${dayAndMonth(start)}` : `de ${dayAndMonth(start)} a ${dayAndMonth(end)}`,
    streakQuip: (days: number) => {
      if (days >= 30) return "Um mês inteiro sem pular um dia. Alguém avisa que férias existem.";
      if (days >= 7) return "Pelo menos uma semana sem pular um dia. A corujinha do Duolingo ficaria orgulhosa.";
      return "Quem precisa de streak quando existe vida lá fora?";
    },
    weekdayLabel: "Seu dia favorito",
    weekdayName: (weekday: number) => WEEKDAYS[weekday]?.name ?? "",
    weekdayInitial: (weekday: number) => WEEKDAYS[weekday]?.initial ?? "",
    weekdayQuip: (weekday: number) => WEEKDAYS[weekday]?.quip ?? "",
    weekdayDescription: (weekday: number, contributions: number) =>
      `${WEEKDAYS[weekday]?.name ?? ""}: ${contributionCount(contributions)}`,
    hourLabel: "Sua hora favorita",
    hourName: (hour: number) => `${hour}h`,
    hourQuip,
    hourCaption: (commits: number) => `Pelo horário local de ${commitCount(commits)} públicos.`,
    hoursDescription: (hour: number, commits: number) =>
      `Commits por hora do dia. O pico é às ${hour}h, com ${commitCount(commits)}.`,
  },
  repositories: {
    title: "Onde você gastou o ano",
    contributions: contributionCount,
    quip: (name: string) => `Você praticamente morou no ${name}. Já dá para pedir comprovante de residência.`,
  },
  languages: {
    label: "A linguagem do seu ano",
    listTitle: "O pódio completo",
    percent,
    description: (name: string, fraction: number) => `${name}: ${percent(fraction)}`,
    quip: (count: number) =>
      count === 1
        ? "Uma linguagem só, o ano inteiro. Relacionamento sério é isso."
        : "As outras até tentaram, mas essa aqui ficou com a guarda do teclado.",
  },
  reach: {
    title: "Seu alcance",
    starsUnit: (stars: number) => (stars === 1 ? "estrela" : "estrelas"),
    starsCaption: "nos seus repositórios",
    followersUnit: (followers: number) => (followers === 1 ? "seguidor" : "seguidores"),
    quip: (stars: number) =>
      stars > 0
        ? "Cada estrela é alguém que jurou que ia olhar seu código “depois, com calma”."
        : "Tem gente acompanhando cada push seu. Sem pressão.",
  },
  vibecode: {
    title: "Índice Vibecode",
    /** "42%" a partir de uma fração de 0 a 1. Zero é "0%"; qualquer coisa acima disso nunca arredonda para zero. */
    percent: (fraction: number) => (fraction === 0 ? "0%" : percent(fraction)),
    /** A porcentagem inteira, para o número animado; `null` quando ela arredonda para menos de 1 e só o texto serve. */
    wholePercent: (fraction: number) => (Math.round(fraction * 100) >= 1 ? Math.round(fraction * 100) : null),
    unit: "dos commits com coautoria de IA",
    /** O placar cru por trás da porcentagem. "Sem assinatura" é o que a amostra mostra: não afirma que não houve IA. */
    scoreboard: (aiCommits: number, otherCommits: number) =>
      `${formatNumber(aiCommits)} ${aiCommits === 1 ? "assinado" : "assinados"} por IA · ${formatNumber(otherCommits)} sem assinatura`,
    hitTitle: "Seu hit do ano nos títulos de commit",
    hitWord: (word: string) => `“${word}”`,
    hitCount: (commits: number) => `em ${commitCount(commits)}`,
    hitDescription: (word: string, commits: number) => `“${word}”, em ${commitCount(commits)}`,
    levelTitle: (level: VibecodeLevel) => VIBECODE_LEVELS[level].title,
    levelQuip: (level: VibecodeLevel) => VIBECODE_LEVELS[level].quip,
    toolsTitle: (count: number) => (count === 1 ? "Sua dupla do ano" : "Suas duplas do ano"),
    commits: commitCount,
    toolDescription: (name: string, commits: number) => `${name}: ${commitCount(commits)}`,
    filesTitle: "Instruções para agentes nos seus repos",
    moreFiles: (count: number) => `+${formatNumber(count)}`,
    moreTools: (count: number) => `+ ${formatNumber(count)} ${count === 1 ? "outra ferramenta" : "outras ferramentas"}`,
    disclaimer: (commits: number, repositories: number) =>
      `Só enxergamos o que é público: uma amostra de ${commitCount(commits)} em ${repositoryCount(repositories)}.`,
    noData: {
      title: "Sem dados",
      unavailableBody: "Não conseguimos ler seus commits públicos desta vez. Sem amostra, sem índice.",
      body: (commits: number, year: number) =>
        commits === 0
          ? `Não achamos commits seus em repositórios públicos em ${year}. Sem amostra, sem índice.`
          : `Só achamos ${commitCount(commits)} em repositórios públicos em ${year}. É pouco para cravar um número.`,
      quip: "Aqui ninguém é acusado de vibecode no chute. O que acontece no repositório privado fica no repositório privado.",
      disclaimer: "O índice só enxerga repositórios públicos e uma amostra de commits.",
    },
  },
  persona: {
    label: (year: number) => `Em ${year}, você foi`,
    footnote: "Escolhida pelos seus hábitos públicos do ano. Qual foi a dos seus amigos?",
  },
  card: {
    brand: (year: number) => `${SITE_NAME} ${year}`,
    personaLabel: (year: number) => `Persona de ${year}`,
    contributionsUnit: (total: number) => (total === 1 ? "contribuição" : "contribuições"),
    streakUnit: (days: number) => (days === 1 ? "dia de sequência" : "dias seguidos"),
    vibecodeLabel: "Índice Vibecode",
    inviteLead: "Descubra a sua em",
    alt: (username: string, persona: string, year: number) =>
      `Card-resumo de @${username} na ${SITE_NAME} ${year}: ${persona}`,
    fileName: (username: string, year: number) => `gitrospectiva-${year}-${username}.png`,
  },
  share: {
    title: "Seu ano em um card",
    download: "Baixar PNG",
    x: "Postar no X",
    linkedIn: "LinkedIn",
    /** O texto padrão do post. Só o X aceita texto pronto; o LinkedIn recebe apenas o link. */
    postText: (persona: string, link: string, year: number) =>
      `Meu ${year} no GitHub: sou ${persona} 🎯 Descubra a sua → ${link} #${SITE_NAME}${year}`,
    description: (username: string, persona: string, year: number) =>
      `@${username} foi ${persona} em ${year}. Descubra qual é a sua persona de dev.`,
    inviteLead: "Chegou aqui por um link? A sua também fica pronta em segundos.",
    inviteCta: "Fazer a minha retrospectiva",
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
        `“${username}” é uma organização, e a ${SITE_NAME} funciona só para perfis de pessoas. CNPJ não ganha retrospectiva. Tenta com o username de alguém do time.`,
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
