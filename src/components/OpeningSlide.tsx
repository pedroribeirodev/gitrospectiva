import Image from "next/image";
import Link from "next/link";
import { ContributionBackdrop } from "@/components/ContributionBackdrop";
import { texts } from "@/content/texts";
import { formatNumber } from "@/lib/format";
import type { Retrospective } from "@/lib/retrospective/types";

/** Slide de abertura: confirma de quem é a retrospectiva. Só apresenta. */
export function OpeningSlide({ retrospective }: { retrospective: Retrospective }) {
  const { profile, totalContributions, year } = retrospective;

  return (
    <main className="relative isolate mx-auto flex min-h-dvh w-full max-w-md flex-col overflow-hidden px-6 py-10">
      <ContributionBackdrop />
      <p className="font-mono text-sm uppercase tracking-widest text-contrib">{texts.opening.eyebrow(year)}</p>

      <section className="flex flex-1 flex-col justify-center gap-8">
        <div className="rise flex flex-col gap-5">
          <Image
            src={profile.avatarUrl}
            alt=""
            width={144}
            height={144}
            preload
            className="size-36 rounded-full border-4 border-contrib bg-surface object-cover"
          />
          <div>
            <p className="text-lg text-fog">{texts.opening.greeting}</p>
            <h1 className="break-words text-5xl font-bold leading-[1.02] tracking-tight">{profile.displayName}</h1>
            <p className="mt-2 font-mono text-fog">@{profile.login}</p>
          </div>
        </div>

        <div className="rise [animation-delay:150ms]">
          <p className="text-7xl font-bold leading-none tracking-tighter text-contrib">
            {formatNumber(totalContributions)}
          </p>
          <p className="mt-2 text-2xl font-medium">
            {texts.opening.contributions(totalContributions)}{" "}
            <span className="text-fog">{texts.opening.inYear(year)}</span>
          </p>
        </div>
      </section>

      <Link
        href="/"
        className="rise rounded-2xl border border-line bg-surface px-6 py-4 text-center text-lg font-bold transition [animation-delay:300ms] hover:border-contrib active:scale-[0.98]"
      >
        {texts.opening.ownCta}
      </Link>
    </main>
  );
}
