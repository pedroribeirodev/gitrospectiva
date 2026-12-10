import { expect, test, type Page } from "@playwright/test";
import { FIXTURE_PREFIX, fixtureNames } from "../src/lib/retrospective/fixtures";

const YEAR = 2026;

/**
 * Telas em que todo slide precisa caber. Os slides têm três layouts de altura
 * (normal, compacto e mínimo; ver `short` e `tiny` no globals.css), e cada um
 * é medido na menor altura em que vale e numa altura do meio da faixa, em
 * larguras de celular comuns. Antes só se mediam 812, 667 e 568, e as alturas
 * entre elas cortavam o fim dos slides sem o teste ver.
 * As três últimas são de computador, onde o player vira um palco mais baixo
 * que a janela: uma para cada layout.
 */
const VIEWPORTS = [
  // normal: a partir de 812
  { width: 375, height: 812 },
  { width: 360, height: 812 },
  // compacto: de 667 a 811
  { width: 412, height: 785 },
  { width: 360, height: 740 },
  { width: 375, height: 667 },
  { width: 360, height: 667 },
  // mínimo: abaixo de 667
  { width: 390, height: 664 },
  { width: 375, height: 601 },
  { width: 320, height: 568 },
  // palco de computador
  { width: 1440, height: 900 },
  { width: 1280, height: 800 },
  { width: 1280, height: 650 },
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

/**
 * Os controles do slide visível e do cabeçalho (links e botões) que não
 * receberiam o toque: no centro de cada um, o elemento do topo é outro. Pega
 * sobreposição, z-index errado e controle esquecido sem `pointer-events-auto`.
 */
function findBlockedControls(page: Page) {
  return page.locator("main").evaluate((player) => {
    const blocked: string[] = [];
    for (const control of player.querySelectorAll("[data-slide] a, [data-slide] button, header a, header button")) {
      const rect = control.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) continue;
      const top = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
      if (top !== control && !control.contains(top)) blocked.push(control.textContent?.trim() || control.outerHTML);
    }
    return blocked;
  });
}

for (const fixture of fixtureNames) {
  test(`o card de ${fixture} sai como imagem PNG`, async ({ request }) => {
    const response = await request.get(`/${YEAR}/${FIXTURE_PREFIX}${fixture}/card.png`);

    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toBe("image/png");
  });
}

for (const viewport of VIEWPORTS) {
  test.describe(`em ${viewport.width}×${viewport.height}`, () => {
    test.use({ viewport });

    for (const fixture of fixtureNames) {
      test(`todo slide de ${fixture} cabe na tela e tem os controles clicáveis`, async ({ page }) => {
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

          const blocked = await findBlockedControls(page);
          expect.soft(blocked, `slide "${slide}" tem controles que não recebem o toque`).toEqual([]);

          if (position < slideCount) {
            await page.keyboard.press("ArrowRight");
            await expect(page.locator(SLIDE)).not.toHaveAttribute("data-slide", slide ?? "");
          }
        }
      });
    }
  });
}

/**
 * A variação do endereço (aqui, maiúsculas no username) tem que virar um
 * redirecionamento HTTP de verdade, antes de a página responder: os robôs das
 * redes não seguem o `meta refresh` que sairia de dentro da página, e o link
 * ficaria sem a pré-visualização do card. No navegador não dá para notar a
 * diferença, porque ele segue os dois.
 */
test("o endereço com maiúsculas redireciona por HTTP para o canônico", async ({ request }) => {
  const [fixture] = fixtureNames;
  const canonical = `/${YEAR}/${FIXTURE_PREFIX}${fixture}`;

  const response = await request.get(canonical.toUpperCase(), { maxRedirects: 0 });

  expect(response.status()).toBe(307);
  expect(new URL(response.headers().location ?? "", "http://localhost").pathname).toBe(canonical);
});
