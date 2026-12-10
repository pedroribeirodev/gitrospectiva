import { motion } from "motion/react";
import { texts } from "@/content/texts";
import type { CommitHours, YearActivity } from "@/lib/retrospective/types";
import { CountUp } from "./CountUp";
import { popVariants, riseVariants } from "./motion";

/**
 * Slide do maior streak, do dia da semana favorito e, quando a amostra de
 * commits permite, da hora favorita. Só apresenta.
 */
export function RhythmSlide({ activity, commitHours }: { activity: YearActivity; commitHours: CommitHours | null }) {
  const { longestStreak, weekdays, favoriteWeekday } = activity;

  return (
    <div className={`flex flex-1 flex-col justify-center short:gap-5 ${commitHours ? "gap-5 tiny:gap-3" : "gap-9"}`}>
      <section>
        <motion.h1 variants={riseVariants} className="font-mono text-xs uppercase tracking-widest text-fog">
          {texts.rhythm.streakLabel}
        </motion.h1>
        <motion.p variants={popVariants} className="mt-1 flex origin-left flex-wrap items-baseline gap-x-3">
          <span className="text-[min(24vw,6.5rem)] font-bold leading-none tracking-tighter text-contrib">
            <CountUp value={longestStreak.days} />
          </span>
          <span className="whitespace-nowrap text-3xl font-bold tracking-tight">{texts.rhythm.streakUnit(longestStreak.days)}</span>
        </motion.p>
        <motion.p variants={riseVariants} className="mt-2 font-mono text-sm text-fog">
          {texts.rhythm.streakRange(longestStreak.start, longestStreak.end)}
        </motion.p>
        <motion.p variants={riseVariants} className="mt-3 text-lg leading-snug tiny:hidden">
          {texts.rhythm.streakQuip(longestStreak.days)}
        </motion.p>
      </section>

      <motion.hr variants={riseVariants} className="border-line short:hidden" />

      <section>
        <motion.h2 variants={riseVariants} className="font-mono text-xs uppercase tracking-widest text-fog">
          {texts.rhythm.weekdayLabel}
        </motion.h2>
        <motion.p variants={riseVariants} className="mt-1 text-[min(11.5vw,3rem)] font-bold leading-none tracking-tight text-contrib">
          {texts.rhythm.weekdayName(favoriteWeekday.weekday)}
        </motion.p>

        <motion.ul variants={riseVariants} className={`mt-5 flex items-end gap-2 short:mt-4 short:h-16 tiny:h-14 ${commitHours ? "h-20" : "h-24"}`}>
          {weekdays.map(({ weekday, contributions, share }) => {
            const isFavorite = weekday === favoriteWeekday.weekday;
            return (
              <li
                key={weekday}
                aria-label={texts.rhythm.weekdayDescription(weekday, contributions)}
                className="flex h-full flex-1 flex-col items-center justify-end gap-1.5"
              >
                <motion.span
                  aria-hidden
                  className={`w-full origin-bottom rounded-md ${isFavorite ? "bg-contrib" : "bg-contrib-deep"}`}
                  style={{ height: `${Math.max(share * 100, 4)}%` }}
                  initial={{ scaleY: 0 }}
                  animate={{ scaleY: 1 }}
                  transition={{ delay: 0.6 + weekday * 0.06, type: "spring", stiffness: 240, damping: 20 }}
                />
                <span
                  aria-hidden
                  className={`font-mono text-xs ${isFavorite ? "font-bold text-contrib" : "text-fog"}`}
                >
                  {texts.rhythm.weekdayInitial(weekday)}
                </span>
              </li>
            );
          })}
        </motion.ul>

        <motion.p variants={riseVariants} className="mt-4 text-lg leading-snug">
          {texts.rhythm.weekdayQuip(favoriteWeekday.weekday)}
        </motion.p>
      </section>

      {commitHours && (
        <>
          <motion.hr variants={riseVariants} className="border-line short:hidden" />
          <HourSection commitHours={commitHours} />
        </>
      )}
    </div>
  );
}

/** A hora favorita ao lado do desenho das 24 horas do dia. */
function HourSection({ commitHours }: { commitHours: CommitHours }) {
  const { hours, favoriteHour, commits } = commitHours;

  return (
    <section>
      <div className="flex items-end justify-between gap-5">
        <div>
          <motion.h2 variants={riseVariants} className="whitespace-nowrap font-mono text-xs uppercase tracking-widest text-fog">
            {texts.rhythm.hourLabel}
          </motion.h2>
          <motion.p variants={riseVariants} className="mt-1 text-[min(11.5vw,3rem)] font-bold leading-none tracking-tight text-contrib">
            {texts.rhythm.hourName(favoriteHour.hour)}
          </motion.p>
        </div>
        <motion.div
          variants={riseVariants}
          role="img"
          aria-label={texts.rhythm.hoursDescription(favoriteHour.hour, favoriteHour.commits)}
          className="flex h-12 min-w-0 flex-1 items-end gap-0.5"
        >
          {hours.map(({ hour, share }) => (
            <span
              key={hour}
              className={`flex-1 rounded-sm ${hour === favoriteHour.hour ? "bg-contrib" : "bg-contrib-deep"}`}
              style={{ height: `${Math.max(share * 100, 6)}%` }}
            />
          ))}
        </motion.div>
      </div>
      <motion.p variants={riseVariants} className="mt-3 text-lg leading-snug short:hidden">
        {texts.rhythm.hourQuip(favoriteHour.hour)}
      </motion.p>
      <motion.p variants={riseVariants} className="mt-1.5 font-mono text-xs text-fog">
        {texts.rhythm.hourCaption(commits)}
      </motion.p>
    </section>
  );
}
