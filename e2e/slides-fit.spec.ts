import { expect, test, type Page } from "@playwright/test";
import { FIXTURE_PREFIX, fixtureNames } from "../src/lib/retrospective/fixtures";

const YEAR = 2026;

/** Telas de celular em que todo slide precisa caber, da mais alta para a mais baixa. */
const VIEWPORTS = [
  { width: 375, height: 812 },
  { width: 375, height: 667 },
  { width: 320, height: 568 },
];

/** Folga, em pixels, para arredondamento de subpixel. */
const TOLERANCE = 1;

/** O slide visível: o contêiner que o player anima, marcado com o id do slide. */
const SLIDE = "[data-slide]";

/**
 * O player depois de hidratado. Antes disso ele ainda não escuta o teclado, e
 * uma tecla apertada cedo demais se perde (acontece com o servidor frio do CI).
 */
const INTERACTIVE_PLAYER = "main[data-interactive]";

/**
 * Quanto o conteúdo do slide visível passa da área útil do contêiner (a caixa
 * sem o padding), em cada lado, em pixels. Zero ou negativo é "cabe".
 */
function measureOverflow(page: Page) {
  return page.locator(SLIDE).evaluate((slide) => {
    const box = slide.getBoundingClientRect();
    const style = getComputedStyle(slide);
    const area = {
      top: box.top + parseFloat(style.paddingTop),
      bottom: box.bottom - parseFloat(style.paddingBottom),
      left: box.left + parseFloat(style.paddingLeft),
      right: box.right - parseFloat(style.paddingRight),
    };
    const overflow = { top: 0, bottom: 0, left: 0, right: 0 };
    for (const element of slide.querySelectorAll("*")) {
      // Texto só para leitores de tela fica recortado em 1px e não ocupa a tela.
      if (element.closest(".sr-only")) continue;
      const rect = element.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) continue;
      overflow.top = Math.max(overflow.top, area.top - rect.top);
      overflow.bottom = Math.max(overflow.bottom, rect.bottom - area.bottom);
      overflow.left = Math.max(overflow.left, area.left - rect.left);
      overflow.right = Math.max(overflow.right, rect.right - area.right);
    }
    return overflow;
  });
}

for (const viewport of VIEWPORTS) {
  test.describe(`em ${viewport.width}×${viewport.height}`, () => {
    test.use({ viewport });

    for (const fixture of fixtureNames) {
      test(`todo slide de ${fixture} cabe na tela`, async ({ page }) => {
        await page.goto(`/${YEAR}/${FIXTURE_PREFIX}${fixture}`);
        await expect(page.locator(INTERACTIVE_PLAYER)).toBeVisible();

        const progress = page.getByRole("progressbar");
        const slideCount = Number(await progress.getAttribute("aria-valuemax"));
        expect(slideCount).toBeGreaterThan(0);

        for (let position = 1; position <= slideCount; position++) {
          await expect(progress).toHaveAttribute("aria-valuenow", String(position));
          // Na troca, o slide que sai e o que entra não convivem: espera sobrar um só, o novo.
          await expect(page.locator(SLIDE)).toHaveCount(1);
          const slide = await page.locator(SLIDE).getAttribute("data-slide");

          const overflow = await measureOverflow(page);
          for (const [side, pixels] of Object.entries(overflow)) {
            expect.soft(pixels, `slide "${slide}" passa ${pixels}px da área útil (${side})`).toBeLessThanOrEqual(TOLERANCE);
          }

          if (position < slideCount) {
            await page.keyboard.press("ArrowRight");
            await expect(page.locator(SLIDE)).not.toHaveAttribute("data-slide", slide ?? "");
          }
        }
      });
    }
  });
}
