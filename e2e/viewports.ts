/**
 * Telas em que todo slide precisa caber. Os slides têm três layouts de altura
 * (normal, compacto e mínimo; ver `short` e `tiny` no globals.css), e cada um
 * é medido na menor altura em que vale e numa altura do meio da faixa, em
 * larguras de celular comuns. Antes só se mediam 812, 667 e 568, e as alturas
 * entre elas cortavam o fim dos slides sem o teste ver.
 * As três últimas são de computador, onde o player vira um palco mais baixo
 * que a janela: uma para cada layout.
 * `src/app/layout-heights.test.ts` cobra que esta lista acompanhe os cortes do CSS.
 */
export const VIEWPORTS = [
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
