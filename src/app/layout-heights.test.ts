import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { VIEWPORTS } from "../../e2e/viewports";

/**
 * Os cortes de altura dos slides vivem em três lugares: as variantes `short` e
 * `tiny` do globals.css, a margem do palco no StoryPlayer e as telas que o
 * teste de navegador mede. Quando um muda sem os outros, um layout passa a
 * valer numa altura em que ninguém o mede, e o fim do slide fica cortado.
 */
const css = readFileSync(new URL("./globals.css", import.meta.url), "utf8");
const player = readFileSync(new URL("../components/stories/StoryPlayer.tsx", import.meta.url), "utf8");

/** Largura, em px, a partir da qual o player vira palco (o `md` do Tailwind, 48rem). */
const WIDE = 768;

function cutsOf(variant: string) {
  const media = new RegExp(
    `@custom-variant ${variant} \\{\\s*@media \\(max-height: (\\d+)px\\), \\(min-width: 48rem\\) and \\(max-height: (\\d+)px\\)`,
  ).exec(css);
  if (!media) throw new Error(`Não achei a variante ${variant} no formato esperado em globals.css`);
  return { phone: Number(media[1]), wide: Number(media[2]) };
}

const stageMargin = Number(/100dvh-(\d+)px/.exec(player)?.[1]);
const short = cutsOf("short");
const tiny = cutsOf("tiny");
const phones = VIEWPORTS.filter((viewport) => viewport.width < WIDE);
const stages = VIEWPORTS.filter((viewport) => viewport.width >= WIDE);

describe("cortes de altura dos slides", () => {
  it("no palco, cada corte fica a margem do palco acima do corte do celular", () => {
    expect(stageMargin).toBeGreaterThan(0);
    expect(short.wide - short.phone).toBe(stageMargin);
    expect(tiny.wide - tiny.phone).toBe(stageMargin);
  });

  it("o teste de navegador mede cada layout na menor altura de celular em que ele vale", () => {
    const heights = phones.map((viewport) => viewport.height);
    expect(heights, "layout normal").toContain(short.phone + 1);
    expect(heights, "layout compacto").toContain(tiny.phone + 1);
    expect(Math.min(...heights), "layout mínimo").toBeLessThanOrEqual(tiny.phone);
  });

  it("o teste de navegador mede os três layouts no palco", () => {
    const heights = stages.map((viewport) => viewport.height);
    expect(heights.some((height) => height > short.wide), "normal").toBe(true);
    expect(heights.some((height) => height > tiny.wide && height <= short.wide), "compacto").toBe(true);
    expect(heights.some((height) => height <= tiny.wide), "mínimo").toBe(true);
  });
});
