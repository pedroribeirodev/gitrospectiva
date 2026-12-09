import { motion } from "motion/react";
import { texts } from "@/content/texts";
import { formatNumber } from "@/lib/format";
import type { Reach } from "@/lib/retrospective/types";
import { CountUp } from "./CountUp";
import { popVariants, riseVariants } from "./motion";

/** Tamanho do número em destaque: a partir de um milhão ele encolhe para caber na largura do celular. */
const headlineSize = (value: number): string =>
  formatNumber(value).length > 7 ? "text-[min(16vw,4.5rem)]" : "text-[min(22vw,6rem)]";

/** Slide do alcance do perfil: estrelas e seguidores. Só apresenta; um número zerado não aparece. */
export function ReachSlide({ reach }: { reach: Reach }) {
  const { stars, followers } = reach;

  return (
    <div className="flex flex-1 flex-col justify-center gap-9 short:gap-5">
      <motion.h1 variants={riseVariants} className="font-mono text-xs uppercase tracking-widest text-fog">
        {texts.reach.title}
      </motion.h1>

      {stars > 0 && (
        <motion.p variants={popVariants} className="origin-left">
          <span className={`block font-bold leading-none tracking-tighter text-contrib ${headlineSize(stars)}`}>
            <CountUp value={stars} />
          </span>
          <span className="mt-1 block text-3xl font-bold tracking-tight">
            <span aria-hidden className="mr-2 text-contrib">
              ★
            </span>
            {texts.reach.starsUnit(stars)}
          </span>
          <span className="block text-lg text-fog">{texts.reach.starsCaption}</span>
        </motion.p>
      )}

      {stars > 0 && followers > 0 && <motion.hr variants={riseVariants} className="border-line short:hidden" />}

      {followers > 0 && (
        <motion.p variants={popVariants} className="origin-left">
          <span
            className={`block font-bold leading-none tracking-tighter ${
              stars > 0 ? "text-[min(15vw,4rem)]" : `${headlineSize(followers)} text-contrib`
            }`}
          >
            <CountUp value={followers} />
          </span>
          <span className="mt-1 block text-3xl font-bold tracking-tight">{texts.reach.followersUnit(followers)}</span>
        </motion.p>
      )}

      <motion.p variants={riseVariants} className="text-lg leading-snug text-fog tiny:hidden">
        {texts.reach.quip(stars)}
      </motion.p>
    </div>
  );
}
