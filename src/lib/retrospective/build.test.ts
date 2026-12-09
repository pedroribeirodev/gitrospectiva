import { describe, expect, it } from "vitest";
import { buildRetrospective } from "./build";
import type { RawProfileData } from "./types";

const rawProfile = (overrides: Partial<RawProfileData> = {}): RawProfileData => ({
  login: "octocat",
  name: "The Octocat",
  avatarUrl: "https://avatars.githubusercontent.com/u/583231",
  totalContributions: 1234,
  ...overrides,
});

describe("buildRetrospective", () => {
  it("traz o perfil e o total de contribuições do ano", () => {
    const retrospective = buildRetrospective(rawProfile(), 2026);

    expect(retrospective).toEqual({
      year: 2026,
      profile: {
        login: "octocat",
        displayName: "The Octocat",
        avatarUrl: "https://avatars.githubusercontent.com/u/583231",
      },
      totalContributions: 1234,
    });
  });

  it("usa o login como nome de exibição quando o perfil não tem nome", () => {
    expect(buildRetrospective(rawProfile({ name: null }), 2026).profile.displayName).toBe("octocat");
    expect(buildRetrospective(rawProfile({ name: "   " }), 2026).profile.displayName).toBe("octocat");
  });
});
