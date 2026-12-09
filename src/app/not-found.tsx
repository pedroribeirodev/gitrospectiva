import type { Metadata } from "next";
import { ErrorScreen } from "@/components/ErrorScreen";
import { texts } from "@/content/texts";
import { SUPPORTED_YEAR } from "@/lib/retrospective/routes";

export const metadata: Metadata = {
  title: texts.site.pageTitle(texts.errors.pageNotFound.title),
};

/** Qualquer endereço desconhecido cai numa página válida, com o campo de username. */
export default function NotFound() {
  return <ErrorScreen year={SUPPORTED_YEAR} error={texts.errors.pageNotFound} submitLabel={texts.form.submit} />;
}
