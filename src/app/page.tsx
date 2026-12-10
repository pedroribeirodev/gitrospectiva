import { ContributionBackdrop, ScreenBackdrop } from "@/components/ContributionBackdrop";
import { UsernameForm } from "@/components/UsernameForm";
import { texts } from "@/content/texts";
import { SUPPORTED_YEAR } from "@/lib/retrospective/routes";

export default function HomePage() {
  return (
    <main className="relative isolate mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center gap-10 overflow-hidden px-6 py-12 md:max-w-2xl md:gap-12 md:overflow-visible">
      <ContributionBackdrop className="md:hidden" />
      <ScreenBackdrop />
      <header className="rise flex flex-col gap-4">
        <p className="font-mono text-sm uppercase tracking-widest text-contrib">{texts.home.eyebrow(SUPPORTED_YEAR)}</p>
        <h1 className="text-5xl font-bold leading-[1.02] tracking-tight md:text-7xl">{texts.home.headline}</h1>
        <p className="text-lg leading-snug text-fog md:max-w-xl md:text-xl">{texts.home.pitch(SUPPORTED_YEAR)}</p>
      </header>
      <div className="rise [animation-delay:120ms] md:max-w-md">
        <UsernameForm year={SUPPORTED_YEAR} autoFocus />
        <p className="mt-4 text-center text-sm text-fog/80 md:text-left">{texts.home.footnote}</p>
      </div>
    </main>
  );
}
