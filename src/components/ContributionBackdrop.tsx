const LEVELS = ["bg-line/60", "bg-contrib-deep", "bg-contrib/40", "bg-contrib/70", "bg-contrib"];
const COLUMNS = 14;
const ROWS = 7;

/** Padrão fixo (sem aleatoriedade) que lembra o heatmap de contribuições. */
function levelAt(index: number): string {
  const value = (index * 7 + Math.floor(index / COLUMNS) * 3) % 11;
  return LEVELS[value > 6 ? 0 : value % LEVELS.length] ?? "bg-line/60";
}

/** Grade decorativa de quadradinhos de contribuição. Não intercepta toques. */
export function ContributionBackdrop() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-x-0 top-0 -z-10 grid grid-cols-14 gap-1.5 p-4 opacity-25 [mask-image:linear-gradient(to_bottom,black,transparent_85%)]"
    >
      {Array.from({ length: COLUMNS * ROWS }, (_, index) => (
        <span key={index} className={`aspect-square rounded-[3px] ${levelAt(index)}`} />
      ))}
    </div>
  );
}
