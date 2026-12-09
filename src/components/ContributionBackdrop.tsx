import { CONTRIBUTION_LEVELS, EMPTY_LEVEL } from "./contributionLevels";

const LEVELS = [EMPTY_LEVEL, ...CONTRIBUTION_LEVELS];
const COLUMNS = 14;
const ROWS = 7;

/** Padrão fixo (sem aleatoriedade) que lembra o heatmap de contribuições. */
function levelAt(index: number): string {
  const value = (index * 7 + Math.floor(index / COLUMNS) * 3) % 11;
  return LEVELS[value > 6 ? 0 : value % LEVELS.length] ?? EMPTY_LEVEL;
}

/** Grade decorativa de quadradinhos de contribuição. Não intercepta toques. */
export function ContributionBackdrop() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-x-0 top-0 -z-10 grid gap-1.5 p-4 opacity-25 [mask-image:linear-gradient(to_bottom,black,transparent_85%)]"
      style={{ gridTemplateColumns: `repeat(${COLUMNS}, minmax(0, 1fr))` }}
    >
      {Array.from({ length: COLUMNS * ROWS }, (_, index) => (
        <span key={index} className={`aspect-square rounded-[3px] ${levelAt(index)}`} />
      ))}
    </div>
  );
}
