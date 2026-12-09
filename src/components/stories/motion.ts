import type { Variants } from "motion/react";

/** Entrada de um slide: os blocos filhos sobem em cascata. */
export const slideVariants: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.09, delayChildren: 0.05 } },
  exit: { opacity: 0, transition: { duration: 0.12 } },
};

/** Bloco de conteúdo que sobe e aparece. */
export const riseVariants: Variants = {
  hidden: { opacity: 0, y: 28 },
  visible: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 260, damping: 24 } },
};

/** Número ou destaque que "estoura" na tela. */
export const popVariants: Variants = {
  hidden: { opacity: 0, scale: 0.6 },
  visible: { opacity: 1, scale: 1, transition: { type: "spring", stiffness: 320, damping: 18 } },
};
