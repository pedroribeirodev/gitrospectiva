"use client";

import { usePathname, useRouter } from "next/navigation";
import { useId, useState, useTransition } from "react";
import { texts } from "@/content/texts";
import { retrospectivePath } from "@/lib/retrospective/routes";
import { isValidUsername, normalizeUsername } from "@/lib/retrospective/username";

type Props = {
  /** Ano da retrospectiva para onde o formulário leva. */
  year: number;
  submitLabel?: string;
  autoFocus?: boolean;
  /** Username já preenchido, para repetir a mesma busca. */
  initialValue?: string;
};

/** Campo de username que leva à página da retrospectiva. */
export function UsernameForm({ year, submitLabel = texts.form.submit, autoFocus = false, initialValue = "" }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const inputId = useId();
  const errorId = useId();
  const [value, setValue] = useState(initialValue);
  const [invalid, setInvalid] = useState(false);
  const [pending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const username = normalizeUsername(value);
    if (!isValidUsername(username)) {
      setInvalid(true);
      return;
    }
    const destination = retrospectivePath(username, year);
    startTransition(() => {
      // Já estamos nesse endereço (tentar de novo): busca os dados outra vez.
      if (destination === pathname) router.refresh();
      else router.push(destination);
    });
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex w-full flex-col gap-3">
      <label htmlFor={inputId} className="font-mono text-xs uppercase tracking-widest text-fog">
        {texts.form.label}
      </label>
      <div className="flex items-center rounded-2xl border border-line bg-surface px-4 focus-within:border-contrib">
        <span aria-hidden className="font-mono text-lg text-fog">
          @
        </span>
        <input
          id={inputId}
          name="username"
          value={value}
          onChange={(event) => {
            setValue(event.target.value);
            setInvalid(false);
          }}
          placeholder={texts.form.placeholder}
          autoFocus={autoFocus}
          autoCapitalize="none"
          autoCorrect="off"
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="go"
          aria-invalid={invalid}
          aria-describedby={invalid ? errorId : undefined}
          className="min-w-0 flex-1 bg-transparent px-2 py-4 font-mono text-lg text-white outline-none placeholder:text-fog/50"
        />
      </div>
      {invalid && (
        <p id={errorId} role="alert" className="text-sm text-amber-300">
          {texts.form.invalid}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="rounded-2xl bg-contrib px-6 py-4 text-lg font-bold text-ink transition hover:brightness-110 active:scale-[0.98] disabled:opacity-70"
      >
        {pending ? texts.form.submitting : submitLabel}
      </button>
    </form>
  );
}
