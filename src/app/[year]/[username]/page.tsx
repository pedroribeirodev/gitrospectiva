import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { ErrorScreen } from "@/components/ErrorScreen";
import { StoryPlayer } from "@/components/stories/StoryPlayer";
import { personas } from "@/content/personas";
import { texts } from "@/content/texts";
import { getRetrospective, type RetrospectiveResult } from "@/lib/retrospective/get";
import {
  canonicalRedirect,
  CARD_SIZE,
  cardImagePath,
  decodeSegment,
  looksLikeYear,
  retrospectivePath,
  SUPPORTED_YEAR,
} from "@/lib/retrospective/routes";

type Props = {
  params: Promise<{ year: string; username: string }>;
};

/**
 * Lê os parâmetros da URL. As variações do endereço (ano não suportado,
 * maiúsculas ou "@" no username) já foram redirecionadas pelo `proxy.ts`, antes de a
 * resposta começar; o redirecionamento daqui é a rede de segurança.
 */
async function resolveParams(params: Props["params"]) {
  const { year, username } = await params;
  if (!looksLikeYear(year)) notFound();

  const target = canonicalRedirect(year, username);
  if (target) redirect(target);

  // Sem redirecionamento, o segmento decodificado já é o username normalizado.
  return { year: SUPPORTED_YEAR, username: decodeSegment(username) };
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
