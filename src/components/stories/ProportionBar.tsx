import { motion } from "motion/react";

/** Largura mínima, em %, de uma barra com algum valor: o suficiente para ela não sumir. */
const MIN_VISIBLE_WIDTH = 2;

type Props = {
  /** Quanto a barra preenche do trilho, de 0 a 1. */
  share: number;
  /** Segundos até a barra começar a crescer. */
  delay: number;
  /** Altura do trilho. */
  height?: "h-2" | "h-2.5";
  /** Classes de cor do preenchimento. */
  fillClassName?: string;
  /** Cor do preenchimento quando ela vem dos dados e não do tema. */
  color?: string;
};

/** Barra horizontal que cresce da esquerda até a proporção informada. Decorativa: o valor é dito pelo texto ao lado. */
export function ProportionBar({ share, delay, height = "h-2.5", fillClassName = "bg-contrib", color }: Props) {
  return (
    <div aria-hidden className={`${height} overflow-hidden rounded-full bg-line`}>
      <motion.div
        className={`h-full origin-left rounded-full ${fillClassName}`}
        style={{ width: `${share > 0 ? Math.max(share * 100, MIN_VISIBLE_WIDTH) : 0}%`, backgroundColor: color }}
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ delay, duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}
      />
    </div>
  );
}
