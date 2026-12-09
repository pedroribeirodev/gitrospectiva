import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { ErrorScreen } from "@/components/ErrorScreen";
import { OpeningSlide } from "@/components/OpeningSlide";
import { texts } from "@/content/texts";
import { getRetrospective } from "@/lib/retrospective/get";
import { normalizeUsername, retrospectivePath, SUPPORTED_YEAR } from "@/lib/retrospective/username";

type Props = {
  params: Promise<{ year: string; username: string }>;
};

/**
 * Lê os parâmetros da URL e leva qualquer variação (ano não suportado,
 * maiúsculas no username) para o endereço canônico da retrospectiva.
 */
async function resolveParams(params: Props["params"]) {
  const { year, username: rawUsername } = await params;
  // Só o que parece um ano é tratado como retrospectiva; o resto é página inexistente.
  if (!/^\d{4}$/.test(year)) notFound();

  const typed = safeDecode(rawUsername);
  const username = normalizeUsername(typed);
  const canonical = retrospectivePath(username);

  if (year !== String(SUPPORTED_YEAR) || typed !== username) {
    redirect(username ? canonical : "/");
  }
  return { year: SUPPORTED_YEAR, username };
}

function safeDecode(segment: string): string {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { year, username } = await resolveParams(params);
  return { title: texts.site.retrospectiveTitle(username, year) };
}

export default async function RetrospectivePage({ params }: Props) {
  const { year, username } = await resolveParams(params);
  const result = await getRetrospective(username, year);

  switch (result.kind) {
    case "ok":
      return <OpeningSlide retrospective={result.retrospective} />;
    case "not_found":
      return <ErrorScreen error={{ ...texts.errors.notFound, body: texts.errors.notFound.body(username) }} />;
    case "organization":
      return <ErrorScreen error={{ ...texts.errors.organization, body: texts.errors.organization.body(username) }} />;
    case "unavailable":
      return (
        <ErrorScreen error={texts.errors.unavailable} submitLabel={texts.errors.retry} initialUsername={username} />
      );
  }
}
