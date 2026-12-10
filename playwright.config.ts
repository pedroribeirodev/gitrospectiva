import { defineConfig } from "@playwright/test";

const PORT = 3210;

/**
 * Testes de navegador. Rodam contra o servidor de desenvolvimento, porque é só
 * nele que existem os perfis de fixture; se já houver um no ar, ele é reaproveitado
 * (o Next não deixa subir dois `next dev` na mesma pasta).
 */
export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  reporter: process.env.CI ? "github" : "list",
  // A primeira visita a cada rota espera o Next compilar a página.
  timeout: 60_000,
  use: {
    baseURL: `http://localhost:${PORT}`,
    browserName: "chromium",
    hasTouch: true,
    // Sem movimento, cada bloco já nasce no lugar final e pode ser medido na hora.
    reducedMotion: "reduce",
  },
  webServer: {
    command: `pnpm dev --port ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
