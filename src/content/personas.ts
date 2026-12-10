/**
 * Catálogo de personas: nome, frase, cor e visual de cada uma, separados dos
 * componentes. O slide final e o card só leem daqui.
 *
 * Regra editorial: os textos zoam hábitos, nunca competência, quantidade ou
 * qualidade do trabalho. Tem que ser algo que a própria pessoa postaria rindo.
 */
import type { PersonaId } from "@/lib/retrospective/types";

/** Lado da grade de pixels do visual de uma persona. */
export const PERSONA_PIXEL_GRID = 11;

export type Persona = {
  name: string;
  /** A frase da persona, na segunda pessoa. */
  phrase: string;
  /** Cor da persona (hex), legível sobre o fundo escuro. */
  color: string;
  /**
   * Visual em pixel art, feito dos mesmos quadradinhos do heatmap: onze linhas
   * de onze caracteres. `#` é o quadradinho cheio, `+` é o de meio-tom e `.` é vazio.
   */
  pixels: readonly string[];
};

export const personas: Record<PersonaId, Persona> = {
  airplane: {
    name: "Modo Avião",
    phrase: "Seu GitHub passou o ano em modo avião. Tem vida fora do terminal, e você foi lá conferir.",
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
    phrase: "Código feito à mão, tecla por tecla. Nenhuma IA foi incomodada na produção deste ano.",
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
