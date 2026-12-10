import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { ErrorScreen } from "@/components/ErrorScreen";
import { StoryPlayer } from "@/components/stories/StoryPlayer";
import { personas } from "@/content/personas";
import { texts } from "@/content/texts";
import { getRetrospective, type RetrospectiveResult } from "@/lib/retrospective/get";
import {
  CARD_SIZE,
  cardImagePath,
  decodeSegment,
  retrospectivePath,
  SUPPORTED_YEAR,
} from "@/lib/retrospective/routes";
import { normalizeUsername } from "@/lib/retrospective/username";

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

  const decoded = decodeSegment(rawUsername);
  const username = normalizeUsername(decoded);

  if (year !== String(SUPPORTED_YEAR) || decoded !== username) {
    redirect(username ? retrospectivePath(username, SUPPORTED_YEAR) : "/");
  }
  return { year: SUPPORTED_YEAR, username };
}

type FailureKind = Exclude<RetrospectiveResult["kind"], "ok">;

/** Texto da tela de erro para cada motivo de não haver retrospectiva. */
function describeFailure(kind: FailureKind, username: string) {
  switch (kind) {
    case "not_found":
      return { ...texts.errors.notFound, body: texts.errors.notFound.body(username) };
    case "organization":
      return { ...texts.errors.organization, body: texts.errors.organization.body(username) };
    case "unavailable":
      return texts.errors.unavailable;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { year, username } = await resolveParams(params);
  const result = await getRetrospective(username, year);
  if (result.kind === "ok") {
    const title = texts.site.retrospectiveTitle(username, year);
    const persona = personas[result.retrospective.persona].name;
    const description = texts.share.description(username, persona, year);
    return {
      title,
      description,
      openGraph: {
        title,
        description,
        url: retrospectivePath(username, year),
        siteName: texts.site.name,
        locale: "pt_BR",
        type: "website",
        images: [{ url: cardImagePath(username, year), ...CARD_SIZE, alt: texts.card.alt(username, persona, year) }],
      },
      // As imagens do X vêm das do Open Graph; aqui só se pede o card grande.
      twitter: { card: "summary_large_image" },
    };
  }
  return { title: texts.site.pageTitle(describeFailure(result.kind, username).title), robots: { index: false } };
}

export default async function RetrospectivePage({ params }: Props) {
  const { year, username } = await resolveParams(params);
  const result = await getRetrospective(username, year);

  if (result.kind === "ok") return <StoryPlayer retrospective={result.retrospective} />;

  const error = describeFailure(result.kind, username);
  return result.kind === "unavailable" ? (
    <ErrorScreen year={year} error={error} submitLabel={texts.errors.retry} initialUsername={username} />
  ) : (
    <ErrorScreen year={year} error={error} />
  );
}
