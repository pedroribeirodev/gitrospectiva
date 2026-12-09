/** Dados brutos de um perfil em um ano, como o cliente do GitHub os devolve. */
export type RawProfileData = {
  login: string;
  name: string | null;
  avatarUrl: string;
  totalContributions: number;
};

/** A retrospectiva pronta para apresentação. Os stories e o card só leem isto. */
export type Retrospective = {
  year: number;
  profile: {
    login: string;
    displayName: string;
    avatarUrl: string;
  };
  totalContributions: number;
};
