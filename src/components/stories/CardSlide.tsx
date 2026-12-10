import { motion } from "motion/react";
import Link from "next/link";
import { personas } from "@/content/personas";
import { texts } from "@/content/texts";
import { CARD_SIZE, cardDownloadPath, cardImagePath, retrospectiveUrl } from "@/lib/retrospective/routes";
import type { Retrospective } from "@/lib/retrospective/types";
import { linkedInShareUrl, xPostUrl } from "@/lib/share";
import { popVariants, riseVariants } from "./motion";

/** Os controles ficam por cima das áreas de toque do player: sem isto, o toque passaria direto. */
const ACTION =
  "pointer-events-auto flex min-h-12 items-center justify-center rounded-full px-4 text-center text-base font-bold transition active:scale-95";
const SECONDARY = `${ACTION} border border-line bg-surface hover:border-contrib`;

/**
 * Slide final: o card-resumo (a mesma imagem da pré-visualização social), o
 * download em PNG, os botões que abrem o post no X e no LinkedIn e o convite
 * para quem chegou por um link gerar a própria retrospectiva. Só apresenta.
 */
export function CardSlide({ retrospective }: { retrospective: Retrospective }) {
  const { year, profile, persona } = retrospective;
  const personaName = personas[persona].name;
  const card = cardImagePath(profile.login, year);
  const link = retrospectiveUrl(profile.login, year);

  return (
    <div className="flex flex-1 flex-col justify-center gap-5 short:gap-3">
      <motion.p variants={riseVariants} className="font-mono text-xs uppercase tracking-widest text-fog">
        {texts.share.title}
      </motion.p>

      <motion.div variants={popVariants}>
        {/* A proporção reserva o espaço enquanto a imagem carrega. Ela recebe toques para o "salvar imagem" do toque longo funcionar. */}
        <img
          src={card}
          alt={texts.card.alt(profile.login, personaName, year)}
          {...CARD_SIZE}
          className="pointer-events-auto h-auto w-full rounded-xl border border-line bg-surface"
        />
      </motion.div>

      <motion.div variants={riseVariants} className="grid grid-cols-2 gap-2">
        <a
          href={cardDownloadPath(profile.login, year)}
          download={texts.card.fileName(profile.login, year)}
          className={`${ACTION} col-span-2 bg-contrib text-ink hover:brightness-110`}
        >
          {texts.share.download}
        </a>
        <a
          href={xPostUrl(texts.share.postText(personaName, link, year))}
          target="_blank"
          rel="noopener noreferrer"
          className={SECONDARY}
        >
          {texts.share.x}
        </a>
        <a href={linkedInShareUrl(link)} target="_blank" rel="noopener noreferrer" className={SECONDARY}>
          {texts.share.linkedIn}
        </a>
      </motion.div>

      <motion.div variants={riseVariants} className="flex flex-col gap-3 border-t border-line pt-4 short:pt-3">
        <p className="text-sm leading-snug text-fog">{texts.share.inviteLead}</p>
        <Link href="/" className={`${ACTION} border border-contrib text-contrib hover:bg-contrib/10`}>
          {texts.share.inviteCta}
        </Link>
      </motion.div>
    </div>
  );
}
