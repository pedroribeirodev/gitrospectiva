import { motion } from "motion/react";
import { texts } from "@/content/texts";
import type { TopRepository } from "@/lib/retrospective/types";
import { riseVariants } from "./motion";
import { ProportionBar } from "./ProportionBar";

/** Slide dos repositórios com mais contribuições no ano. Só apresenta; espera ao menos um repositório. */
export function RepositoriesSlide({ repositories }: { repositories: TopRepository[] }) {
  const favorite = repositories[0];

  return (
    <div className="flex flex-1 flex-col justify-center gap-8 short:gap-5">
      <motion.h1 variants={riseVariants} className="text-4xl font-bold leading-[1.02] tracking-tight short:text-3xl">
        {texts.repositories.title}
      </motion.h1>

      <ol className="flex flex-col gap-6 short:gap-4">
        {repositories.map(({ nameWithOwner, owner, name, contributions, share }, index) => {
          const isFavorite = index === 0;
          return (
            <motion.li key={nameWithOwner} variants={riseVariants} className="flex items-start gap-4">
              <span
                aria-hidden
                className={`w-9 shrink-0 font-mono text-5xl font-bold leading-none tracking-tighter short:text-4xl ${
                  isFavorite ? "text-contrib" : "text-fog/60"
                }`}
              >
                {index + 1}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-mono text-xs text-fog">{owner}/</p>
                <p className={`line-clamp-2 break-words font-bold leading-tight ${isFavorite ? "text-3xl short:text-2xl" : "text-2xl short:text-xl"}`}>
                  {name}
                </p>
                <div className="mt-2">
                  <ProportionBar
                    share={share}
                    delay={0.45 + index * 0.12}
                    height="h-2"
                    fillClassName={isFavorite ? "bg-contrib" : "bg-contrib/60"}
                  />
                </div>
                <p className="mt-1.5 font-mono text-sm text-fog">{texts.repositories.contributions(contributions)}</p>
              </div>
            </motion.li>
          );
        })}
      </ol>

      {favorite && (
        <motion.p variants={riseVariants} className="text-lg leading-snug text-fog tiny:hidden">
          {texts.repositories.quip(favorite.name)}
        </motion.p>
      )}
    </div>
  );
}
