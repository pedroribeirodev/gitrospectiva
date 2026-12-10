import { describe, expect, it } from "vitest";
import { buildRetrospective } from "./build";
import { FIXTURE_PREFIX, fixtureNames, fixtureProfile } from "./fixtures";
import type { PersonaId, PersonaStrength } from "./types";

const YEAR = 2026;

/**
 * A persona de cada perfil de fixture, e se ela veio de um sinal forte ou só da
 * maior pontuação. Serve de consulta (qual fixture abrir para ver cada persona)
 * e de alarme: uma mudança de limiar ou de pontuação que troque a persona de um
 * perfil aparece aqui, e a troca passa a ser uma decisão, não um acidente.
 */
const EXPECTED: Record<string, [PersonaId, PersonaStrength]> = {
  cheio: ["vibeCoder", "strong"],
  dupla: ["reviewer", "leaning"],
  artesanal: ["artisan", "strong"],
  "sem-amostra": ["reviewer", "leaning"],
  disfarcado: ["owl", "strong"],
  "poucos-repos": ["reviewer", "leaning"],
  "sem-linguagens": ["reviewer", "leaning"],
  "muitos-seguidores": ["reviewer", "leaning"],
  "sem-repos": ["reviewer", "leaning"],
  "ano-vazio": ["airplane", "strong"],
  "persona-coruja": ["owl", "strong"],
  "persona-maratonista": ["streakRunner", "strong"],
  "persona-guerreiro": ["weekendWarrior", "strong"],
  "persona-revisor": ["reviewer", "strong"],
  "persona-poliglota": ["polyglot", "strong"],
};

describe("perfis de fixture", () => {
  it("toda fixture tem a persona esperada registrada aqui", () => {
    expect([...fixtureNames].sort()).toEqual(Object.keys(EXPECTED).sort());
  });

  it.each(Object.entries(EXPECTED))("%s recebe %j", (name, [persona, personaStrength]) => {
    const raw = fixtureProfile(`${FIXTURE_PREFIX}${name}`, YEAR);
    if (!raw) throw new Error(`fixture "${name}" não existe`);

    expect(buildRetrospective(raw, YEAR)).toMatchObject({ persona, personaStrength });
  });

  it("as oito personas têm ao menos uma fixture para ver no navegador", () => {
    const reached = new Set(Object.values(EXPECTED).map(([persona]) => persona));

    expect(reached.size).toBe(8);
  });
});
