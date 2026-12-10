import { describe, expect, it } from "vitest";
import { PERSONA_PIXEL_GRID, personas } from "./personas";

describe("catálogo de personas", () => {
  // O slide desenha a grade como ela vem: uma linha curta ou um caractere estranho sairia torto na tela.
  it.each(Object.entries(personas))("o visual de %s é uma grade completa de pixels válidos", (_, { pixels }) => {
    expect(pixels).toHaveLength(PERSONA_PIXEL_GRID);
    for (const row of pixels) {
      expect(row).toMatch(new RegExp(`^[#+.]{${PERSONA_PIXEL_GRID}}$`));
    }
  });

  it.each(Object.entries(personas))("a cor de %s é um hex de seis dígitos", (_, { color }) => {
    expect(color).toMatch(/^#[0-9a-f]{6}$/i);
  });
});
