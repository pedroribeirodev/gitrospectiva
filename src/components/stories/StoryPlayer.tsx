"use client";

import { AnimatePresence, MotionConfig, motion } from "motion/react";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { ContributionBackdrop, ScreenBackdrop } from "@/components/ContributionBackdrop";
import { texts } from "@/content/texts";
import type { Retrospective } from "@/lib/retrospective/types";
import { CardSlide } from "./CardSlide";
import { HeatmapSlide } from "./HeatmapSlide";
import { LanguagesSlide } from "./LanguagesSlide";
import { slideVariants } from "./motion";
import { OpeningSlide } from "./OpeningSlide";
import { PersonaSlide } from "./PersonaSlide";
import { ReachSlide } from "./ReachSlide";
import { RepositoriesSlide } from "./RepositoriesSlide";
import { RhythmSlide } from "./RhythmSlide";
import { TotalSlide } from "./TotalSlide";
import { VibecodeSlide } from "./VibecodeSlide";

type Slide = { id: string; content: ReactNode };

/**
 * A sequência de slides de uma retrospectiva. Ano sem atividade vai da
 * abertura direto para a persona e o card, e um slide sem o que mostrar (nenhum
 * repositório, nenhuma linguagem, nenhuma estrela nem seguidor) é pulado. O
 * Índice Vibecode aparece sempre que há atividade: sem amostra, ele mesmo diz
 * que está sem dados. A persona e o card-resumo fecham toda retrospectiva.
 */
function slidesFor(retrospective: Retrospective): Slide[] {
  const { activity, commitHours, year, topRepositories, topLanguages, reach, vibecode } = retrospective;
  const slides: Slide[] = [{ id: "opening", content: <OpeningSlide retrospective={retrospective} /> }];
  if (activity) {
    slides.push(
      { id: "total", content: <TotalSlide retrospective={retrospective} /> },
      { id: "heatmap", content: <HeatmapSlide activity={activity} year={year} /> },
      { id: "rhythm", content: <RhythmSlide activity={activity} commitHours={commitHours} /> },
    );
    if (topRepositories.length > 0) {
      slides.push({ id: "repositories", content: <RepositoriesSlide repositories={topRepositories} /> });
    }
    if (topLanguages.length > 0) {
      slides.push({ id: "languages", content: <LanguagesSlide languages={topLanguages} /> });
    }
    if (reach) {
      slides.push({ id: "reach", content: <ReachSlide reach={reach} /> });
    }
    slides.push({ id: "vibecode", content: <VibecodeSlide vibecode={vibecode} year={year} /> });
  }
  slides.push(
    { id: "persona", content: <PersonaSlide retrospective={retrospective} /> },
    { id: "card", content: <CardSlide retrospective={retrospective} /> },
  );
  return slides;
}

const TAP_ZONE =
  "absolute inset-y-0 z-10 w-1/2 cursor-pointer outline-none [-webkit-tap-highlight-color:transparent] focus-visible:bg-white/5 disabled:cursor-default";

/**
 * Seta ao lado do palco, só em tela larga, onde nada indicaria que um clique
 * na metade do slide troca de slide. É um atalho visual das áreas de toque:
 * fica fora da árvore de acessibilidade e do Tab para não duplicar os botões
 * "anterior" e "próximo", que já estão lá. Por isso também não pode ganhar o
 * foco no clique: um elemento escondido com foco volta a aparecer para o leitor
 * de tela, sem nome, e ao ser desabilitado no último slide largaria o foco no nada.
 */
function StageArrow({ direction, onClick, disabled }: { direction: "back" | "forward"; onClick: () => void; disabled: boolean }) {
  return (
    <button
      type="button"
      aria-hidden
      tabIndex={-1}
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
      disabled={disabled}
      className="hidden size-12 shrink-0 cursor-pointer items-center justify-center rounded-full border border-line bg-surface text-xl text-fog transition hover:border-contrib hover:text-white active:scale-95 disabled:cursor-default disabled:opacity-0 md:flex"
    >
      {direction === "back" ? "←" : "→"}
    </button>
  );
}

/**
 * Player de stories em tela cheia: toque na metade direita avança, na esquerda
 * volta, e a barra segmentada mostra a posição. Em tela larga o player não
 * estica: vira um palco com moldura no centro, com o fundo ocupando a tela e
 * uma seta de cada lado. O palco tem 48px a menos que a janela (o
 * `100dvh-48px` da classe abaixo); os cortes de altura `short` e `tiny` do
 * globals.css contam com esse número, em pixels, e mudam junto com ele.
 *
 * Camadas, de baixo para cima: fundo decorativo, áreas de toque (z-10),
 * conteúdo do slide (z-20, não intercepta toques) e cabeçalho (z-30, só o link
 * intercepta). Elementos interativos dentro de um slide precisam de
 * `pointer-events-auto`.
 */
export function StoryPlayer({ retrospective }: { retrospective: Retrospective }) {
  const slides = slidesFor(retrospective);
  const lastIndex = slides.length - 1;
  const [position, setPosition] = useState(0);
  const index = Math.min(position, lastIndex);
  const slide = slides[index];

  const goBack = () => setPosition(Math.max(index - 1, 0));
  const goForward = () => setPosition(Math.min(index + 1, lastIndex));

  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      if (event.key === "ArrowRight") setPosition((current) => Math.min(current + 1, lastIndex));
      if (event.key === "ArrowLeft") setPosition((current) => Math.max(current - 1, 0));
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [lastIndex]);

  // Só depois de hidratar o player responde a toque e teclado. Declarado depois
  // do efeito do teclado, para a marca aparecer com ele já ligado.
  const [interactive, setInteractive] = useState(false);
  useEffect(() => setInteractive(true), []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative isolate flex h-dvh items-center justify-center md:gap-6">
        <ScreenBackdrop />
        <StageArrow direction="back" onClick={goBack} disabled={index === 0} />
        <main
          data-interactive={interactive ? "" : undefined}
          className="relative isolate h-dvh w-full max-w-md select-none overflow-hidden md:h-[min(calc(100dvh-48px),880px)] md:rounded-[2rem] md:border md:border-line md:bg-ink md:shadow-[0_0_140px_-40px] md:shadow-contrib/40"
        >
          <ContributionBackdrop />

          <button
            type="button"
            aria-label={texts.player.previous}
            onClick={goBack}
            disabled={index === 0}
            className={`${TAP_ZONE} left-0`}
          />
          <button
            type="button"
            aria-label={texts.player.next}
            onClick={goForward}
            disabled={index === lastIndex}
            className={`${TAP_ZONE} right-0`}
          />

          <header className="pointer-events-none absolute inset-x-0 top-0 z-30 flex flex-col gap-3 px-4 pt-3">
            <div
              role="progressbar"
              aria-label={texts.player.progress(index + 1, slides.length)}
              aria-valuemin={1}
              aria-valuemax={slides.length}
              aria-valuenow={index + 1}
              className="flex gap-1"
            >
              {slides.map(({ id }, segment) => (
                <span key={id} className="h-1 flex-1 overflow-hidden rounded-full bg-white/20">
                  <motion.span
                    className="block h-full origin-left rounded-full bg-contrib"
                    initial={false}
                    animate={{ scaleX: segment <= index ? 1 : 0 }}
                    transition={{ duration: 0.3, ease: "easeOut" }}
                  />
                </span>
              ))}
            </div>
            <div className="flex items-center justify-between gap-3 px-2">
              <p className="truncate font-mono text-xs uppercase tracking-widest text-contrib">
                {texts.player.eyebrow(retrospective.year)}
              </p>
              <Link
                href="/"
                className="pointer-events-auto whitespace-nowrap rounded-full border border-line bg-surface px-4 py-2 text-sm font-bold transition hover:border-contrib active:scale-95"
              >
                {texts.player.ownCta}
              </Link>
            </div>
          </header>

          <div aria-live="polite" className="pointer-events-none absolute inset-0 z-20">
            <AnimatePresence mode="wait" initial={false}>
              {slide && (
                <motion.div
                  key={slide.id}
                  data-slide={slide.id}
                  variants={slideVariants}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  className="absolute inset-0 flex flex-col px-6 pb-8 pt-24 short:pb-5 short:pt-20"
                >
                  {slide.content}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </main>
        <StageArrow direction="forward" onClick={goForward} disabled={index === lastIndex} />
      </div>
    </MotionConfig>
  );
}
