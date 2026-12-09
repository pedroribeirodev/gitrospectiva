"use client";

import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { useEffect } from "react";
import { formatNumber } from "@/lib/format";

/** Número que conta de zero até o valor. Leitores de tela recebem o valor final direto. */
export function CountUp({ value }: { value: number }) {
  const reducedMotion = useReducedMotion();
  const count = useMotionValue(0);
  const text = useTransform(count, (current) => formatNumber(Math.round(current)));

  useEffect(() => {
    if (reducedMotion) {
      count.set(value);
      return;
    }
    const controls = animate(count, value, { duration: 1.1, ease: [0.2, 0.8, 0.2, 1] });
    return () => controls.stop();
  }, [count, value, reducedMotion]);

  return (
    <>
      <span className="sr-only">{formatNumber(value)}</span>
      <motion.span aria-hidden>{text}</motion.span>
    </>
  );
}
