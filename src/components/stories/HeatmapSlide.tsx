import { motion } from "motion/react";
import { CONTRIBUTION_LEVELS, EMPTY_LEVEL } from "@/components/contributionLevels";
import { texts } from "@/content/texts";
import type { HeatmapLevel, YearActivity } from "@/lib/retrospective/types";
import { riseVariants } from "./motion";

const LEVEL_CLASSES: Record<HeatmapLevel, string> = {
  0: EMPTY_LEVEL,
  1: CONTRIBUTION_LEVELS[0],
  2: CONTRIBUTION_LEVELS[1],
  3: CONTRIBUTION_LEVELS[2],
  4: CONTRIBUTION_LEVELS[3],
};

/** Slide do heatmap do ano, com o mês e o dia mais intensos. Só apresenta. */
export function HeatmapSlide({ activity, year }: { activity: YearActivity; year: number }) {
  const { heatmap, busiestMonth, busiestDay } = activity;

  return (
    <div className="flex flex-1 flex-col justify-center gap-7 short:gap-4 tiny:gap-3">
      <motion.h1
        variants={riseVariants}
        className="text-4xl font-bold leading-[1.02] tracking-tight short:text-3xl tiny:text-2xl"
      >
        {texts.heatmap.title}
      </motion.h1>

      <motion.div
        role="img"
        aria-label={texts.heatmap.description(year)}
        className="grid grid-cols-4 gap-x-3 gap-y-3"
        variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.05 } } }}
      >
        {heatmap.map(({ month, firstWeekday, days }) => (
          <motion.div
            key={month}
            variants={{ hidden: { opacity: 0, scale: 0.7 }, visible: { opacity: 1, scale: 1 } }}
            className="flex flex-col gap-1.5"
          >
            <p
              className={`font-mono text-[11px] uppercase tracking-widest ${
                month === busiestMonth.month ? "font-bold text-contrib" : "text-fog"
              }`}
            >
              {texts.heatmap.monthShort(month)}
            </p>
            <div className="grid grid-cols-7 gap-[2px]">
              {Array.from({ length: firstWeekday }, (_, index) => (
                <span key={`blank-${index}`} />
              ))}
              {days.map(({ date, level }) => (
                <span key={date} className={`aspect-square rounded-[2px] ${LEVEL_CLASSES[level]}`} />
              ))}
            </div>
          </motion.div>
        ))}
      </motion.div>

      <motion.dl variants={riseVariants} className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl border border-line bg-surface/90 p-4 short:p-3">
          <dt className="font-mono text-[11px] uppercase tracking-widest text-fog">{texts.heatmap.busiestMonthLabel}</dt>
          <dd className="mt-1.5">
            <span className="block text-xl font-bold capitalize leading-tight text-contrib">
              {texts.calendar.monthName(busiestMonth.month)}
            </span>
            <span className="text-sm text-fog">{texts.calendar.contributionCount(busiestMonth.contributions)}</span>
          </dd>
        </div>
        <div className="rounded-2xl border border-line bg-surface/90 p-4 short:p-3">
          <dt className="font-mono text-[11px] uppercase tracking-widest text-fog">{texts.heatmap.busiestDayLabel}</dt>
          <dd className="mt-1.5">
            <span className="block text-xl font-bold leading-tight text-contrib">
              {texts.calendar.dayAndMonth(busiestDay.date)}
            </span>
            <span className="text-sm text-fog">{texts.calendar.contributionCount(busiestDay.contributions)}</span>
          </dd>
        </div>
      </motion.dl>

      <motion.p variants={riseVariants} className="text-lg leading-snug text-fog tiny:hidden">
        {texts.heatmap.quip(busiestMonth.month)}
      </motion.p>
    </div>
  );
}
