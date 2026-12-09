import { ErrorScreen } from "@/components/ErrorScreen";
import { texts } from "@/content/texts";

/** Qualquer endereço desconhecido cai numa página válida, com o campo de username. */
export default function NotFound() {
  return (
    <ErrorScreen error={texts.errors.pageNotFound} submitLabel={texts.form.submit} />
  );
}
