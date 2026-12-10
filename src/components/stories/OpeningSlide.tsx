import { motion } from "motion/react";
import Image from "next/image";
import { texts } from "@/content/texts";
import type { Retrospective } from "@/lib/retrospective/types";
import { popVariants, riseVariants } from "./motion";

/** Slide de abertura: confirma de quem é a retrospectiva. Só apresenta. */
export function OpeningSlide({ retrospective }: { retrospective: Retrospective }) {
  const { profile, activity, year } = retrospective;

  return (
    <div className="flex flex-1 flex-col justify-center gap-8 short:gap-5">
      <motion.div variants={popVariants} className="origin-left">
        <Image
          src={profile.avatarUrl}
          alt=""
          width={160}
          height={160}
          preload
          className="size-40 rounded-full short:size-28 tiny:size-20 border-4 border-contrib bg-surface object-cover"
        />
      </motion.div>
      <motion.div variants={riseVariants}>
        <p className="text-xl text-fog">{texts.opening.greeting}</p>
        {/* Nomes longos encolhem nas telas baixas; o que passar de quatro linhas é cortado com reticências. */}
        <h1 className="line-clamp-4 break-words text-5xl font-bold leading-[1.05] tracking-tight short:text-4xl tiny:text-3xl">
          {profile.displayName}
        </h1>
        <p className="mt-3 font-mono text-lg text-contrib">@{profile.login}</p>
      </motion.div>
      {!activity && (
        <motion.p variants={riseVariants} className="text-lg text-fog">
          {texts.opening.emptyYear(year)}
        </motion.p>
      )}
      <motion.p variants={riseVariants} className="text-lg text-fog">
        <span className="pointer-fine:hidden">{texts.opening.hint}</span>
        <span className="hidden pointer-fine:inline">{texts.opening.hintPointer}</span> <span aria-hidden>→</span>
      </motion.p>
    </div>
  );
}
