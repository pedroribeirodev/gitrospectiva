import { CONTRIBUTION_LEVELS, EMPTY_LEVEL } from "./contributionLevels";

const LEVELS = [EMPTY_LEVEL, ...CONTRIBUTION_LEVELS];
const COLUMNS = 14;
const ROWS = 7;
const SCREEN_COLUMNS = 40;
const SCREEN_ROWS = 10;

/** Padrão fixo (sem aleatoriedade) que lembra o heatmap de contribuições. */
function levelAt(index: number, columns: number): string {
  const value = (index * 7 + Math.floor(index / columns) * 3) % 11;
  return LEVELS[value > 6 ? 0 : value % LEVELS.length] ?? EMPTY_LEVEL;
}

function Squares({ columns, rows, className }: { columns: number; rows: number; className: string }) {
  return (
    <div
      aria-hidden
      className={`pointer-events-none -z-10 grid ${className}`}
      style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
    >
      {Array.from({ length: columns * rows }, (_, index) => (
        <span key={index} className={`aspect-square rounded-[3px] ${levelAt(index, columns)}`} />
      ))}
    </div>
  );
}

/** Grade decorativa de quadradinhos de contribuição, no topo da coluna de conteúdo. Não intercepta toques. */
export function ContributionBackdrop({ className = "" }: { className?: string }) {
  return (
    <Squares
      columns={COLUMNS}
      rows={ROWS}
      className={`absolute inset-x-0 top-0 gap-1.5 p-4 opacity-25 [mask-image:linear-gradient(to_bottom,black,transparent_85%)] ${className}`}
    />
  );
}

/** O fundo de uma página de coluna única (inicial, erro): a grade da coluna no celular e a de tela cheia em tela larga. */
export function PageBackdrop() {
  return (
    <>
      <ContributionBackdrop className="md:hidden" />
      <ScreenBackdrop />
    </>
  );
}

/**
 * A mesma grade para a tela inteira, só em tela larga: ocupa o que sobra em
 * volta da coluna de conteúdo, para ela não ficar solta num fundo vazio.
 */
export function ScreenBackdrop() {
  return (
    <Squares
      columns={SCREEN_COLUMNS}
      rows={SCREEN_ROWS}
      className="fixed inset-x-0 top-0 hidden gap-2 p-6 opacity-15 [mask-image:linear-gradient(to_bottom,black,transparent_80%)] md:grid"
    />
  );
}
