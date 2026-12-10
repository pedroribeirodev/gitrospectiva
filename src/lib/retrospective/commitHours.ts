import type { CommitHours, RawSampledRepository } from "./types";

/** Abaixo disso, os commits com fuso conhecido não sustentam uma hora favorita. */
const SUFFICIENT_COMMITS_WITH_TIME_ZONE = 20;

const MINUTE_MS = 60_000;

/** Fuso no fim de uma data ISO 8601: `Z` ou `±HH:MM`. */
const UTC_OFFSET = /(Z|([+-])(\d{2}):(\d{2}))$/;

/** Minutos de diferença para UTC do fuso de uma data ISO 8601; `null` quando a data não traz fuso. */
function utcOffsetMinutesOf(date: string): number | null {
  const match = UTC_OFFSET.exec(date);
  if (!match) return null;
  const [, zone, sign, hours, minutes] = match;
  if (zone === "Z") return 0;
  return (sign === "-" ? -1 : 1) * (Number(hours) * 60 + Number(minutes));
}

/**
 * Hora local (0 a 23) em que o autor escreveu o commit: o instante de autoria
 * visto no fuso da data de commit. `null` quando o fuso do autor não é
 * conhecido ou alguma das datas é ilegível.
 */
function localHourOf(authoredAt: string, committedAtByAuthor: string | null): number | null {
  if (!committedAtByAuthor) return null;
  const authoredTime = Date.parse(authoredAt);
  const offsetMinutes = utcOffsetMinutesOf(committedAtByAuthor);
  if (Number.isNaN(authoredTime) || offsetMinutes === null) return null;
  return new Date(authoredTime + offsetMinutes * MINUTE_MS).getUTCHours();
}

/**
 * Em que horas do dia o perfil commita, no horário local de quem escreveu.
 * Só entram os commits da amostra com fuso conhecido do autor; com poucos
 * deles, não há hora favorita (`null`).
 */
export function buildCommitHours(repositories: RawSampledRepository[] | null): CommitHours | null {
  const totals = Array.from({ length: 24 }, () => 0);
  let commits = 0;
  for (const repository of repositories ?? []) {
    for (const { authoredAt, committedAtByAuthor } of repository.commits) {
      const hour = localHourOf(authoredAt, committedAtByAuthor);
      if (hour === null) continue;
      totals[hour]! += 1;
      commits++;
    }
  }
  if (commits < SUFFICIENT_COMMITS_WITH_TIME_ZONE) return null;

  // No empate, a hora mais cedo.
  const largest = Math.max(...totals);
  const favorite = totals.indexOf(largest);
  return {
    hours: totals.map((count, hour) => ({ hour, commits: count, share: count / largest })),
    favoriteHour: { hour: favorite, commits: largest },
    commits,
  };
}
