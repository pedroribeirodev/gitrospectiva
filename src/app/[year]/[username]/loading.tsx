import { CONTRIBUTION_LEVELS } from "@/components/contributionLevels";
import { texts } from "@/content/texts";

export default function Loading() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col items-center justify-center gap-6 px-6">
      <div aria-hidden className="flex gap-1.5">
        {CONTRIBUTION_LEVELS.map((level, index) => (
          <span
            key={level}
            className={`size-5 animate-pulse rounded-[4px] ${level}`}
            style={{ animationDelay: `${index * 150}ms` }}
          />
        ))}
      </div>
      <p role="status" className="font-mono text-sm text-fog">
        {texts.loading}
      </p>
    </main>
  );
}
