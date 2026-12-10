/**
 * Catálogo de personas: nome, frase, cor e visual de cada uma, separados dos
 * componentes. O slide da persona e o card só leem daqui.
 *
 * Regra editorial: os textos zoam hábitos, nunca competência, quantidade ou
 * qualidade do trabalho. Tem que ser algo que a própria pessoa postaria rindo.
 */
import type { HabitPersonaId, PersonaId, PersonaStrength } from "@/lib/retrospective/types";

/** Lado da grade de pixels do visual de uma persona. */
export const PERSONA_PIXEL_GRID = 11;

/** Opacidade de cada tipo de pixel do visual: cheio e meio-tom. O vazio não está aqui: quem desenha decide como apagá-lo. */
export const PERSONA_PIXEL_OPACITY: Record<string, number> = { "#": 1, "+": 0.45 };

export type Persona = {
  name: string;
  /** A frase da persona, na segunda pessoa, para quando o sinal dela é forte. */
  phrase: string;
  /** Cor da persona (hex), legível sobre o fundo escuro. */
  color: string;
  /**
   * Visual em pixel art, feito dos mesmos quadradinhos do heatmap: onze linhas
   * de onze caracteres. `#` é o quadradinho cheio, `+` é o de meio-tom e `.` é vazio.
   */
  pixels: readonly string[];
};

/**
 * A frase para quando a persona venceu só pela maior pontuação, sem sinal
 * forte: fala de uma inclinação e não afirma o hábito. Tem que ser verdadeira
 * para o perfil mais fraco que pode recebê-la (ver `habitScores`). Toda
 * persona de hábito tem a sua; as demais só existem com sinal forte.
 */
type Catalog = {
  [Id in PersonaId]: Persona & { leaningPhrase: Id extends HabitPersonaId ? string : null };
};

export const personas: Catalog = {
  airplane: {
    name: "Modo Avião",
    phrase: "Seu GitHub passou o ano em modo avião. Tem vida fora do terminal, e você foi lá conferir.",
    leaningPhrase: null,
    color: "#58a6ff",
    pixels: [
      ".....#.....",
      ".....#.....",
      "....###....",
      "....###....",
      ".#########.",
      "###########",
      "+...###...+",
      "....###....",
      "....###....",
      "..+#####+..",
      "..+++.+++..",
    ],
  },
  vibeCoder: {
    name: "Vibe Coder",
    phrase: "Você dá a direção e a IA pisa no acelerador. O teclado virou item opcional.",
    leaningPhrase: null,
    color: "#f778ba",
    pixels: [
      "....#......",
      "....#......",
      "...###.....",
      "..#####....",
      "#########..",
      "..#####....",
      "...###..+..",
      "....#...+..",
      "....#.+++++",
      "........+..",
      "........+..",
    ],
  },
  artisan: {
    name: "Artesão",
    // Afirma só o que a amostra mostra: quem usa IA sem assinar o commit também chega aqui.
    phrase: "Nos commits que a gente viu, nenhuma IA conhecida assinou embaixo. Se alguma ajudou, ficou nos bastidores.",
    leaningPhrase: null,
    color: "#e3b341",
    pixels: [
      "...........",
      ".#########.",
      "###########",
      "###########",
      ".#########.",
      "....+++....",
      "....+++....",
      "....+++....",
      "....+++....",
      "....+++....",
      "....+++....",
    ],
  },
  owl: {
    name: "Coruja",
    phrase: "Seu expediente começa quando o resto do fuso vai dormir. Commit bom é commit de madrugada.",
    leaningPhrase: "Não é toda noite, mas a madrugada já conhece o seu teclado. Tem uma coruja aí dentro esperando o próximo prazo.",
    color: "#a371f7",
    pixels: [
      "##.......##",
      "###########",
      "#+++###+++#",
      "#+.+###+.+#",
      "#+++###+++#",
      "#####+#####",
      "####+++####",
      ".#########.",
      ".#########.",
      "..#######..",
      "...+...+...",
    ],
  },
  streakRunner: {
    name: "Maratonista de Streak",
    phrase: "Dia sem commit? Não conhece. Seu calendário tem mais verde que gramado de estádio.",
    // Chega a qualquer perfil com atividade, até o de um único dia: só afirma que há um quadradinho verde.
    leaningPhrase: "Ainda não é maratona, mas toda corrida começa com o primeiro quadradinho verde. O seu já está no calendário.",
    color: "#fb8f44",
    pixels: [
      ".....#.....",
      "....##.....",
      "....###....",
      "...####.#..",
      "..#####.##.",
      ".##########",
      ".###+++####",
      ".##+++++###",
      ".##+++++###",
      "..##+++###.",
      "...######..",
    ],
  },
  weekendWarrior: {
    name: "Guerreiro de Fim de Semana",
    phrase: "Sábado e domingo são os seus dias úteis. O side project agradece, o sofá reclama.",
    leaningPhrase: "Durante a semana você até segura, mas no fim de semana o editor abre sozinho. O side project já percebeu.",
    color: "#ff7b72",
    pixels: [
      ".........##",
      "........###",
      ".......###.",
      "......###..",
      ".....###...",
      ".+..###....",
      ".++###.....",
      "..+++......",
      "..#.++.....",
      ".#...++....",
      "#.....+....",
    ],
  },
  reviewer: {
    name: "Revisor Implacável",
    phrase: "Nenhum PR passa sem a sua opinião. O “LGTM” só sai depois da última linha lida.",
    leaningPhrase: "Entre uma tarefa e outra, você dá uma espiada no código dos outros. Tem um revisor aí dentro pedindo mais PRs.",
    color: "#39c5cf",
    pixels: [
      "...####....",
      ".##....##..",
      ".#......#..",
      "#........#.",
      "#........#.",
      "#........#.",
      ".#......#..",
      ".##....##..",
      "...####++..",
      "........++.",
      ".........++",
    ],
  },
  polyglot: {
    name: "Poliglota",
    phrase: "Uma linguagem só é pouco para você. Seu editor troca de sintaxe mais do que você troca de aba.",
    leaningPhrase: "Uma linguagem só não deu conta do seu ano. Ainda não é coleção de sintaxes, mas você já programa com sotaque.",
    color: "#7ee787",
    pixels: [
      "########...",
      "########...",
      "########...",
      "########...",
      "###++++++++",
      ".#.++++++++",
      "#..++++++++",
      "...++++++++",
      "...++++++++",
      ".........+.",
      "..........+",
    ],
  },
};

/** A frase da persona para a força do sinal que a escolheu. */
export const personaPhrase = (id: PersonaId, strength: PersonaStrength): string => {
  const { phrase, leaningPhrase } = personas[id];
  return strength === "leaning" ? (leaningPhrase ?? phrase) : phrase;
};
