import { motion } from "motion/react";
import { texts } from "@/content/texts";
import type { VibecodeIndex } from "@/lib/retrospective/types";
import { CountUp } from "./CountUp";
import { popVariants, riseVariants } from "./motion";
import { ProportionBar } from "./ProportionBar";


/** Rótulo pequeno em maiúsculas que abre cada bloco do slide. */
const LABEL = "font-mono text-xs uppercase tracking-widest text-fog";
/** Rodapé com a limitação do índice, separado do resto por uma linha. */
const DISCLAIMER = "border-t border-line pt-3 text-sm leading-snug text-fog";

/**
 * Slide do Índice Vibecode: proporção dos commits amostrados com coautoria de
 * IA, ferramentas e arquivos de instrução para agentes. Só apresenta; sem
 * amostra suficiente, diz que está sem dados em vez de mostrar um número.
 */
export function VibecodeSlide({ vibecode, year }: { vibecode: VibecodeIndex; year: number }) {
  if (vibecode.kind === "no_data") {
    return (
      <div className="flex flex-1 flex-col justify-center gap-7 short:gap-5">
        <div>
          <motion.h1 variants={riseVariants} className={LABEL}>
            {texts.vibecode.title}
          </motion.h1>
          <motion.p
            variants={popVariants}
            className="mt-2 origin-left text-[min(18vw,5rem)] font-bold leading-none tracking-tighter text-fog"
          >
            {texts.vibecode.noData.title}
          </motion.p>
        </div>
        <motion.p variants={riseVariants} className="text-2xl font-bold leading-tight tracking-tight">
          {vibecode.reason === "sample_unavailable"
            ? texts.vibecode.noData.unavailableBody
            : texts.vibecode.noData.body(vibecode.sampledCommits, year)}
        </motion.p>
        <motion.p variants={riseVariants} className="text-lg leading-snug text-fog tiny:hidden">
          {texts.vibecode.noData.quip}
        </motion.p>
        <motion.p variants={riseVariants} className={DISCLAIMER}>
          {texts.vibecode.noData.disclaimer}
        </motion.p>
      </div>
    );
  }

  const {
    level,
    fraction,
    aiCommits,
    sampledCommits,
    sampledRepositories,
    tools,
    otherTools,
    agentInstructionFiles,
    otherAgentInstructionFiles,
    topCommitWord,
  } = vibecode;
  const wholePercent = texts.vibecode.wholePercent(fraction);
  // Os arquivos de instrução são o bloco que cede espaço: com ferramentas e hit
  // na tela eles não cabem em nenhum celular; só com ferramentas, saem nas telas baixas.
  const filesVisibility = tools.length === 0 ? undefined : topCommitWord ? "hidden" : "short:hidden";
  // Ferramentas e hit juntos enchem a tela: os blocos se aproximam, e nas telas mínimas o hit sai.
  const crowded = tools.length > 0 && topCommitWord !== null;

  return (
    <div className={`flex flex-1 flex-col justify-center ${crowded ? "gap-5 short:gap-3" : "gap-6 short:gap-3.5"}`}>
      <div>
        <motion.h1 variants={riseVariants} className={LABEL}>
          {texts.vibecode.title}
        </motion.h1>
        <motion.p variants={popVariants} className="mt-1 origin-left">
          <span className="block text-[min(26vw,7rem)] font-bold leading-none tracking-tighter text-contrib short:text-[min(22vw,5.5rem)]">
            {/* Abaixo de 1% não há o que contar: o texto diz "0%" ou "<1%". */}
            {wholePercent !== null ? (
              <>
                <CountUp value={wholePercent} />%
              </>
            ) : (
              texts.vibecode.percent(fraction)
            )}
          </span>
          <span className="mt-1 block text-lg text-fog">{texts.vibecode.unit}</span>
          <span className="mt-1 block font-mono text-xs text-fog tiny:hidden">
            {texts.vibecode.scoreboard(aiCommits, sampledCommits - aiCommits)}
          </span>
        </motion.p>
      </div>

      <motion.div variants={riseVariants}>
        <h2 className="text-3xl font-bold leading-tight tracking-tight short:text-2xl">
          {texts.vibecode.levelTitle(level)}
        </h2>
        <p className="mt-2 text-lg leading-snug text-fog short:mt-1 short:text-base tiny:hidden">
          {texts.vibecode.levelQuip(level)}
        </p>
      </motion.div>

      {tools.length > 0 && (
        <motion.div variants={riseVariants}>
          <h2 className={LABEL}>{texts.vibecode.toolsTitle(tools.length)}</h2>
          <ul className="mt-3 flex flex-col gap-2.5 short:mt-2 short:gap-2">
            {tools.map(({ name, commits, share }, index) => (
              <li key={name} aria-label={texts.vibecode.toolDescription(name, commits)}>
                <div aria-hidden className="flex items-baseline justify-between gap-3">
                  <span className="truncate text-lg font-medium">{name}</span>
                  <span className="whitespace-nowrap font-mono text-sm text-fog">{texts.vibecode.commits(commits)}</span>
                </div>
                <div className="mt-1">
                  <ProportionBar share={share} delay={0.5 + index * 0.1} height="h-2" />
                </div>
              </li>
            ))}
          </ul>
          {otherTools > 0 && (
            <p className="mt-2 font-mono text-xs text-fog tiny:hidden">{texts.vibecode.moreTools(otherTools)}</p>
          )}
        </motion.div>
      )}

      {topCommitWord && (
        <motion.div variants={riseVariants} className={crowded ? "tiny:hidden" : undefined}>
          <h2 className={LABEL}>{texts.vibecode.hitTitle}</h2>
          <p
            aria-label={texts.vibecode.hitDescription(topCommitWord.word, topCommitWord.commits)}
            className="mt-1 flex items-baseline justify-between gap-3"
          >
            <span aria-hidden className="truncate text-2xl font-bold tracking-tight text-contrib short:text-xl">
              {texts.vibecode.hitWord(topCommitWord.word)}
            </span>
            <span aria-hidden className="whitespace-nowrap font-mono text-sm text-fog">
              {texts.vibecode.hitCount(topCommitWord.commits)}
            </span>
          </p>
        </motion.div>
      )}

      {agentInstructionFiles.length > 0 && (
        <motion.div variants={riseVariants} className={filesVisibility}>
          <h2 className={LABEL}>{texts.vibecode.filesTitle}</h2>
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {agentInstructionFiles.map((file) => (
              <li key={file} className="rounded-md border border-line bg-surface px-2 py-0.5 font-mono text-xs">
                {file}
              </li>
            ))}
            {otherAgentInstructionFiles > 0 && (
              <li className="px-1 py-0.5 font-mono text-xs text-fog">
                {texts.vibecode.moreFiles(otherAgentInstructionFiles)}
              </li>
            )}
          </ul>
        </motion.div>
      )}

      <motion.p variants={riseVariants} className={DISCLAIMER}>
        {texts.vibecode.disclaimer(sampledCommits, sampledRepositories)}
      </motion.p>
    </div>
  );
}
