import { motion } from "motion/react";
import { PERSONA_PIXEL_GRID, personaPhrase, personas } from "@/content/personas";
import { texts } from "@/content/texts";
import type { Retrospective } from "@/lib/retrospective/types";
import { popVariants, riseVariants } from "./motion";

/** Opacidade de cada tipo de pixel do visual: cheio e meio-tom. Vazio não é desenhado. */
const PIXEL_OPACITY: Record<string, number> = { "#": 1, "+": 0.45 };

/**
 * O visual da persona, em pixel art, na cor dela. Os quadradinhos acendem em
 * onda, na diagonal, como um heatmap sendo preenchido.
 */
function PersonaPixels({ pixels, color }: { pixels: readonly string[]; color: string }) {
  return (
    <div
      aria-hidden
      className="grid w-[min(52vw,13rem)] gap-[3px] short:w-[min(38vw,9rem)] tiny:w-[min(30vw,7rem)]"
      style={{ gridTemplateColumns: `repeat(${PERSONA_PIXEL_GRID}, minmax(0, 1fr))` }}
    >
      {pixels.flatMap((row, y) =>
        // A grade chega completa do catálogo: o teste dele garante onze linhas de onze pixels válidos.
        Array.from(row, (pixel, x) => {
          const opacity = PIXEL_OPACITY[pixel];
          return opacity === undefined ? (
            <span key={`${x}-${y}`} className="aspect-square rounded-[3px] bg-white/[0.04]" />
          ) : (
            <motion.span
              key={`${x}-${y}`}
              className="aspect-square rounded-[3px]"
              style={{ backgroundColor: color }}
              initial={{ opacity: 0, scale: 0.2 }}
              animate={{ opacity, scale: 1 }}
              transition={{ delay: 0.25 + (x + y) * 0.035, type: "spring", stiffness: 300, damping: 20 }}
            />
          );
        }),
      )}
    </div>
  );
}

/** Slide final: a persona do perfil, com nome, frase, cor e visual do catálogo. Só apresenta. */
export function PersonaSlide({ retrospective }: { retrospective: Retrospective }) {
  const { name, color, pixels } = personas[retrospective.persona];
  const phrase = personaPhrase(retrospective.persona, retrospective.personaStrength);

  return (
    <div className="flex flex-1 flex-col justify-center gap-7 short:gap-4">
      <motion.div variants={popVariants} className="relative w-fit origin-left">
        {/* Brilho na cor da persona, atrás do visual. */}
        <div aria-hidden className="absolute inset-0 -z-10 opacity-30 blur-3xl" style={{ backgroundColor: color }} />
        <PersonaPixels pixels={pixels} color={color} />
      </motion.div>

      <div>
        <motion.p variants={riseVariants} className="font-mono text-xs uppercase tracking-widest text-fog">
          {texts.persona.label(retrospective.year)}
        </motion.p>
        <motion.h1
          variants={riseVariants}
          className="mt-2 text-balance text-[min(13.5vw,3.75rem)] font-bold leading-[0.98] tracking-tighter short:text-[min(11.5vw,3rem)]"
          style={{ color }}
        >
          {name}
        </motion.h1>
      </div>

      <motion.p variants={riseVariants} className="text-2xl font-bold leading-tight tracking-tight short:text-xl">
        {phrase}
      </motion.p>

      <motion.p variants={riseVariants} className="border-t border-line pt-3 text-sm leading-snug text-fog">
        {texts.persona.footnote}
      </motion.p>
    </div>
  );
}
