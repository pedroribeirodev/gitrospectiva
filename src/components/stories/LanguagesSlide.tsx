import { motion } from "motion/react";
import { texts } from "@/content/texts";
import type { TopLanguage } from "@/lib/retrospective/types";
import { popVariants, riseVariants } from "./motion";

/** Cor de uma linguagem que o GitHub não coloriu. */
const FALLBACK_COLOR = "var(--color-fog)";

/** Slide das linguagens mais usadas no ano. Só apresenta; espera ao menos uma linguagem. */
export function LanguagesSlide({ languages }: { languages: TopLanguage[] }) {
  const favorite = languages[0];
  if (!favorite) return null;

  return (
    <div className="flex flex-1 flex-col justify-center gap-9 short:gap-5">
      <div>
        <motion.h1 variants={riseVariants} className="font-mono text-xs uppercase tracking-widest text-fog">
          {texts.languages.label}
        </motion.h1>
        <motion.p
          variants={popVariants}
          className="mt-2 origin-left break-words text-[min(15vw,4rem)] font-bold leading-[0.95] tracking-tighter text-contrib"
        >
          {favorite.name}
        </motion.p>
        <motion.p variants={riseVariants} className="mt-4 text-lg leading-snug text-fog tiny:hidden">
          {texts.languages.quip(languages.length)}
        </motion.p>
      </div>

      <motion.div variants={riseVariants}>
        <h2 className="font-mono text-xs uppercase tracking-widest text-fog">{texts.languages.listTitle}</h2>
        <ul className="mt-4 flex flex-col gap-3.5 short:mt-3 short:gap-2.5">
          {languages.map(({ name, color, fraction, share }, index) => (
            <li key={name} aria-label={texts.languages.description(name, fraction)}>
              <div aria-hidden className="flex items-baseline justify-between gap-3">
                <span className="flex min-w-0 items-center gap-2.5 text-lg font-medium">
                  <span
                    className="size-3 shrink-0 rounded-full ring-1 ring-white/25"
                    style={{ backgroundColor: color ?? FALLBACK_COLOR }}
                  />
                  <span className="truncate">{name}</span>
                </span>
                <span className="font-mono text-lg font-bold">{texts.languages.percent(fraction)}</span>
              </div>
              <div aria-hidden className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-line">
                <motion.div
                  className="h-full origin-left rounded-full ring-1 ring-inset ring-white/15"
                  style={{ width: `${Math.max(share * 100, 2)}%`, backgroundColor: color ?? FALLBACK_COLOR }}
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ delay: 0.5 + index * 0.1, duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}
                />
              </div>
            </li>
          ))}
        </ul>
      </motion.div>
    </div>
  );
}
