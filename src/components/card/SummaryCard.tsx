import { PERSONA_PIXEL_OPACITY, personaPhrase, personas } from "@/content/personas";
import { texts } from "@/content/texts";
import { formatNumber } from "@/lib/format";
import { CARD_SIZE, SITE_ORIGIN } from "@/lib/retrospective/routes";
import type { Retrospective } from "@/lib/retrospective/types";

/**
 * As cores do tema (`globals.css`), repetidas aqui porque a imagem é desenhada
 * fora do navegador, sem Tailwind nem variáveis de CSS.
 */
const INK = "#05080a";
const LINE = "#1f2b31";
const CONTRIB = "#39d353";
const FOG = "#8b9aa3";
const PAPER = "#f3f7f5";

const PADDING = 56;
const PIXEL = 21;
const PIXEL_GAP = 4;

/** O pixel vazio do visual da persona fica quase apagado, como no slide. */
const EMPTY_PIXEL_OPACITY = 0.04;

type Stat = { value: string; label: string };

/**
 * Os principais números do ano. O Modo Avião não leva números: um ano vazio ou
 * quase vazio não vira placar. Cada número só entra quando há o que mostrar.
 */
function statsOf({ persona, totalContributions, activity, vibecode }: Retrospective): Stat[] {
  if (persona === "airplane") return [];
  const stats: Stat[] = [
    { value: formatNumber(totalContributions), label: texts.card.contributionsUnit(totalContributions) },
  ];
  if (activity) {
    const { days } = activity.longestStreak;
    stats.push({ value: formatNumber(days), label: texts.card.streakUnit(days) });
  }
  if (vibecode.kind === "measured") {
    stats.push({ value: texts.vibecode.percent(vibecode.fraction), label: texts.card.vibecodeLabel });
  }
  return stats;
}

/** Nomes compridos de persona encolhem para não passar de duas linhas. */
const nameSize = (name: string): number => (name.length <= 12 ? 88 : name.length <= 18 ? 70 : 58);

/**
 * O card-resumo: a persona e os principais números do ano em uma imagem. É
 * desenhado pelo `ImageResponse`, que só entende flexbox e estilos inline:
 * todo elemento com mais de um filho precisa de `display: flex`.
 */
export function SummaryCard({ retrospective }: { retrospective: Retrospective }) {
  const { year, profile, persona, personaStrength } = retrospective;
  const { name, color, pixels } = personas[persona];
  const stats = statsOf(retrospective);

  return (
    <div
      style={{
        ...CARD_SIZE,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: PADDING,
        backgroundColor: INK,
        // Brilho na cor da persona, atrás do visual.
        backgroundImage: `radial-gradient(circle at 16% 48%, ${color}40, ${INK}00 46%)`,
        color: PAPER,
        fontFamily: "Space Grotesk",
        fontWeight: 500,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 26, fontWeight: 700 }}>
        <span style={{ color: CONTRIB, letterSpacing: 4, textTransform: "uppercase" }}>{texts.card.brand(year)}</span>
        <span style={{ color: FOG }}>@{profile.login}</span>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 48 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: PIXEL_GAP, flexShrink: 0 }}>
          {pixels.map((row, y) => (
            <div key={y} style={{ display: "flex", gap: PIXEL_GAP }}>
              {Array.from(row, (pixel, x) => (
                <div
                  key={x}
                  style={{
                    width: PIXEL,
                    height: PIXEL,
                    borderRadius: 4,
                    backgroundColor: PERSONA_PIXEL_OPACITY[pixel] === undefined ? PAPER : color,
                    opacity: PERSONA_PIXEL_OPACITY[pixel] ?? EMPTY_PIXEL_OPACITY,
                  }}
                />
              ))}
            </div>
          ))}
        </div>

        <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
          <span style={{ color: FOG, fontSize: 22, letterSpacing: 3, textTransform: "uppercase" }}>
            {texts.card.personaLabel(year)}
          </span>
          <span
            style={{ marginTop: 6, color, fontSize: nameSize(name), fontWeight: 700, lineHeight: 1, letterSpacing: -2 }}
          >
            {name}
          </span>
          <span style={{ marginTop: 20, fontSize: stats.length > 0 ? 30 : 34, lineHeight: 1.3 }}>
            {personaPhrase(persona, personaStrength)}
          </span>
        </div>
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "space-between",
          gap: 40,
          borderTop: `2px solid ${LINE}`,
          paddingTop: 24,
        }}
      >
        {/* Os números não encolhem; o convite fica em duas linhas, à direita, para nunca encostar neles. */}
        <div style={{ display: "flex", gap: 56, flexShrink: 0 }}>
          {stats.map(({ value, label }) => (
            <div key={label} style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontSize: 52, fontWeight: 700, lineHeight: 1, letterSpacing: -1 }}>{value}</span>
              <span style={{ marginTop: 8, color: FOG, fontSize: 24 }}>{label}</span>
            </div>
          ))}
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", flexShrink: 0, fontSize: 24 }}>
          <span style={{ color: FOG }}>{texts.card.inviteLead}</span>
          <span style={{ marginTop: 8, color: CONTRIB, fontWeight: 700 }}>{new URL(SITE_ORIGIN).host}</span>
        </div>
      </div>
    </div>
  );
}
