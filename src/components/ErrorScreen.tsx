import { ContributionBackdrop, ScreenBackdrop } from "@/components/ContributionBackdrop";
import { UsernameForm } from "@/components/UsernameForm";
import { texts } from "@/content/texts";

type Props = {
  /** Ano da retrospectiva para onde o campo de username leva. */
  year: number;
  error: { emoji: string; title: string; body: string };
  submitLabel?: string;
  /** Username já preenchido no campo, para tentar a mesma busca de novo. */
  initialUsername?: string;
};

/** Tela de erro com humor e o campo para tentar outro username. */
export function ErrorScreen({ year, error, submitLabel = texts.errors.tryAnother, initialUsername }: Props) {
  const { emoji, title, body } = error;
  return (
    <main className="relative isolate mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center gap-10 overflow-hidden px-6 py-12 md:overflow-visible">
      <ContributionBackdrop className="md:hidden" />
      <ScreenBackdrop />
      <header className="rise flex flex-col gap-4">
        <p aria-hidden className="text-6xl">
          {emoji}
        </p>
        <h1 className="text-4xl font-bold leading-tight tracking-tight">{title}</h1>
        <p className="text-lg leading-snug text-fog">{body}</p>
      </header>
      <div className="rise [animation-delay:120ms]">
        <UsernameForm year={year} submitLabel={submitLabel} initialValue={initialUsername} />
      </div>
    </main>
  );
}
