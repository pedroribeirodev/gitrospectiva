import type { HabitPersonaId, PersonaId, Retrospective } from "./types";

/** Com menos contribuições do que isto no ano, o perfil esteve em Modo Avião. */
const NEARLY_EMPTY_CONTRIBUTIONS = 10;

/** A madrugada da Coruja: das 22h às 4h59, no horário local de quem commitou. */
const isNightHour = (hour: number): boolean => hour >= 22 || hour < 5;

/** A partir desta fração dos commits com hora conhecida feitos de madrugada, a hora é um sinal forte. */
const STRONG_NIGHT_FRACTION = 0.3;

/** A partir de tantos dias seguidos com contribuição, o streak é um sinal forte. */
const STRONG_STREAK_DAYS = 30;

/** A partir desta fração das contribuições no sábado e no domingo, o fim de semana é um sinal forte. */
const STRONG_WEEKEND_FRACTION = 0.4;

/** A partir desta fração de reviews entre commits, pull requests, issues e reviews, revisar é um sinal forte. */
const STRONG_REVIEW_FRACTION = 0.3;

/** Uma linguagem conta para o Poliglota quando tem pelo menos esta fatia do ano. */
const RELEVANT_LANGUAGE_FRACTION = 0.1;

/** A partir de tantas linguagens relevantes, a variedade é um sinal forte. */
const STRONG_LANGUAGE_COUNT = 4;

/**
 * Abaixo de tantas contribuições, uma fração delas (no fim de semana, em
 * reviews) não sustenta um hábito: quatro contribuições num único sábado não
 * fazem de ninguém um Guerreiro de Fim de Semana. Sem essa base, o hábito não pontua.
 */
const SUFFICIENT_HABIT_CONTRIBUTIONS = 20;

/** Fração das contribuições que cai no sábado e no domingo em uma semana uniforme: o fim de semana só pontua acima disto. */
const UNIFORM_WEEKEND_FRACTION = 2 / 7;

const SATURDAY = 6;
const SUNDAY = 0;

/** O que a escolha da persona lê: a retrospectiva já construída, sem a própria persona. */
type PersonaSignals = Omit<Retrospective, "persona" | "personaStrength">;

type PersonaChoice = Pick<Retrospective, "persona" | "personaStrength">;

/** Fração de `part` em `total`; 0 quando não há total. */
const fractionOf = (part: number, total: number): number => (total > 0 ? part / total : 0);

/** Como `fractionOf`, mas 0 também quando o total é pequeno demais para sustentar um hábito. */
const habitFractionOf = (part: number, total: number): number =>
  total >= SUFFICIENT_HABIT_CONTRIBUTIONS ? fractionOf(part, total) : 0;

/**
 * As personas de hábito, na ordem de prioridade, cada uma com a sua pontuação:
 * quanto do caminho entre o ponto de partida de qualquer perfil e o limiar o
 * sinal já andou. Zero é o ponto de partida; a partir de 1 o sinal é forte.
 * O streak de todo perfil com atividade é de pelo menos um dia, então sempre
 * há uma pontuação acima de zero.
 */
function habitScores({
  activity,
  commitHours,
  contributionsByType,
  topLanguages,
}: PersonaSignals): [HabitPersonaId, number][] {
  // Sem hora favorita confiável (`commitHours` nulo), a Coruja não pontua.
  const nightCommits = (commitHours?.hours ?? [])
    .filter(({ hour }) => isNightHour(hour))
    .reduce((sum, { commits }) => sum + commits, 0);

  const weekdays = activity?.weekdays ?? [];
  const weekend = weekdays
    .filter(({ weekday }) => weekday === SATURDAY || weekday === SUNDAY)
    .reduce((sum, { contributions }) => sum + contributions, 0);
  const allWeek = weekdays.reduce((sum, { contributions }) => sum + contributions, 0);

  const reviews = contributionsByType.find(({ type }) => type === "reviews")?.count ?? 0;
  const allTypes = contributionsByType.reduce((sum, { count }) => sum + count, 0);

  const relevantLanguages = topLanguages.filter(({ fraction }) => fraction >= RELEVANT_LANGUAGE_FRACTION).length;

  return [
    ["owl", fractionOf(nightCommits, commitHours?.commits ?? 0) / STRONG_NIGHT_FRACTION],
    ["streakRunner", (activity?.longestStreak.days ?? 0) / STRONG_STREAK_DAYS],
    [
      "weekendWarrior",
      Math.max(0, habitFractionOf(weekend, allWeek) - UNIFORM_WEEKEND_FRACTION) /
        (STRONG_WEEKEND_FRACTION - UNIFORM_WEEKEND_FRACTION),
    ],
    ["reviewer", habitFractionOf(reviews, allTypes) / STRONG_REVIEW_FRACTION],
    // Uma linguagem só é o ponto de partida de todo perfil: a variedade pontua a partir da segunda.
    ["polyglot", Math.max(0, relevantLanguages - 1) / (STRONG_LANGUAGE_COUNT - 1)],
  ];
}

/**
 * Escolhe a persona do perfil. Determinística, por prioridade:
 * 1. Modo Avião, para ano vazio ou quase vazio;
 * 2. Vibe Coder, com coautoria de IA acima do limiar do Índice Vibecode;
 * 3. a primeira persona de hábito com sinal forte, na ordem de `habitScores`;
 * 4. Artesão, com amostra suficiente e nenhum sinal de IA;
 * 5. sem nada disso, o hábito de maior pontuação; no empate, o que vem antes na ordem.
 *
 * O Artesão fica depois dos hábitos porque o sinal dele é uma ausência: não
 * ver IA nos commits não prova que ela não foi usada (a maior parte do uso não
 * deixa assinatura), e um hábito medido diz mais sobre o perfil.
 *
 * Só no passo 5 a persona é uma inclinação (`leaning`), e não um sinal forte.
 *
 * Os limiares do Índice Vibecode (amostra suficiente e proporção de vibe coder)
 * são os do próprio índice: a persona nunca contradiz o slide anterior.
 */
export function choosePersona(signals: PersonaSignals): PersonaChoice {
  const strong = (persona: PersonaId): PersonaChoice => ({ persona, personaStrength: "strong" });

  const { activity, totalContributions, vibecode } = signals;
  if (!activity || totalContributions < NEARLY_EMPTY_CONTRIBUTIONS) return strong("airplane");

  if (vibecode.kind === "measured" && vibecode.level === "vibe") return strong("vibeCoder");

  const scores = habitScores(signals);
  const strongHabit = scores.find(([, score]) => score >= 1);
  if (strongHabit) return strong(strongHabit[0]);

  if (vibecode.kind === "measured" && vibecode.level === "handmade") return strong("artisan");

  // `reduce` só troca quando a pontuação é maior: no empate fica quem veio antes.
  const [persona] = scores.reduce((best, candidate) => (candidate[1] > best[1] ? candidate : best));
  return { persona, personaStrength: "leaning" };
}
