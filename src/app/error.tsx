"use client";

import { useEffect } from "react";
import { ErrorScreen } from "@/components/ErrorScreen";
import { texts } from "@/content/texts";
import { SUPPORTED_YEAR } from "@/lib/retrospective/routes";

/** Última barreira: qualquer falha inesperada vira uma tela válida, nunca um erro cru. */
export default function ErrorPage({ error }: { error: unknown }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return <ErrorScreen year={SUPPORTED_YEAR} error={texts.errors.unavailable} />;
}
