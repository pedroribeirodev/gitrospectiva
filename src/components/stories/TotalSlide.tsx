import { motion } from "motion/react";
import { texts } from "@/content/texts";
import { formatNumber } from "@/lib/format";
import type { Retrospective } from "@/lib/retrospective/types";
import { CountUp } from "./CountUp";
import { popVariants, riseVariants } from "./motion";

/** Slide do total de contribuições com a quebra por tipo. Só apresenta. */
export function TotalSlide({ retrospective }: { retrospective: Retrospective }) {
  const { totalContributions, contributionsByType, otherContributions, year } = retrospective;

  return (
    <div className="flex flex-1 flex-col justify-center gap-10 short:gap-6">
      <div>
        <motion.p variants={riseVariants} className="text-2xl text-fog">
          {texts.total.lead(year)}
        </motion.p>
        <motion.h1 variants={popVariants} className="origin-left">
          <span className="block text-[min(20vw,5.5rem)] font-bold leading-none tracking-tighter text-contrib">
            <CountUp value={totalContributions} />
          </span>
          <span className="mt-1 block text-4xl font-bold tracking-tight">{texts.total.unit(totalContributions)}</span>
        </motion.h1>
        <motion.p variants={riseVariants} className="mt-4 text-lg leading-snug text-fog tiny:hidden">
          {texts.total.quip}
        </motion.p>
      </div>

      <motion.div variants={riseVariants}>
        <h2 className="font-mono text-xs uppercase tracking-widest text-fog">{texts.total.breakdownTitle}</h2>
        <ul className="mt-4 flex flex-col gap-4 short:gap-3">
          {contributionsByType.map(({ type, count, share }, index) => (
            <li key={type}>
              <div className="flex items-baseline justify-between">
                <span className="text-lg font-medium">{texts.total.typeName(type)}</span>
                <span className="font-mono text-lg font-bold">{formatNumber(count)}</span>
              </div>
              <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-line">
                <motion.div
                  className="h-full origin-left rounded-full bg-contrib"
                  style={{ width: `${share * 100}%` }}
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ delay: 0.5 + index * 0.1, duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}
                />
              </div>
            </li>
          ))}
        </ul>
        {otherContributions > 0 && <p className="mt-3 text-sm text-fog">{texts.total.other(otherContributions)}</p>}
      </motion.div>
    </div>
  );
}
