import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { SummaryCard } from "@/components/card/SummaryCard";
import { texts } from "@/content/texts";
import { getRetrospective } from "@/lib/retrospective/get";
import { CARD_SIZE, decodeSegment, SUPPORTED_YEAR } from "@/lib/retrospective/routes";

/** As fontes do card não dependem da requisição: são lidas uma vez, a partir da raiz do projeto. */
const font = (file: string) => readFile(join(process.cwd(), "assets/fonts", file));
const fonts = Promise.all([font("SpaceGrotesk-Medium.woff"), font("SpaceGrotesk-Bold.woff")]);

/**
 * A retrospectiva já fica 24 horas no cache; a imagem fica só mais uma hora na
 * CDN e no navegador, para o card não se afastar muito do que a página mostra.
 */
const CACHED = "public, max-age=3600, s-maxage=3600";

/** Parâmetro que pede o card como arquivo para baixar, em vez de imagem para exibir. */
const DOWNLOAD_PARAM = "download";

/**
 * Imagem do card-resumo de um perfil em um ano, em PNG. É a pré-visualização
 * social da página da retrospectiva e o arquivo que o botão de download entrega.
 * Com `?download`, a resposta vem como anexo: os navegadores embutidos das redes
 * ignoram o atributo `download` do link e, sem isso, só abririam a imagem.
 */
export async function GET(request: Request, { params }: { params: Promise<{ year: string; username: string }> }) {
  const { year, username } = await params;
  if (year !== String(SUPPORTED_YEAR)) return new Response(null, { status: 404 });

  const result = await getRetrospective(decodeSegment(username), SUPPORTED_YEAR);
  if (result.kind === "unavailable") return new Response(null, { status: 503, headers: { "Cache-Control": "no-store" } });
  if (result.kind !== "ok") return new Response(null, { status: 404 });

  const { retrospective } = result;
  const [medium, bold] = await fonts;
  // Sem a amostra de commits a retrospectiva não foi para o cache; o card incompleto também não vai.
  const incomplete = retrospective.vibecode.kind === "no_data" && retrospective.vibecode.reason === "sample_unavailable";

  return new ImageResponse(<SummaryCard retrospective={retrospective} />, {
    ...CARD_SIZE,
    fonts: [
      { name: "Space Grotesk", data: medium, weight: 500, style: "normal" },
      { name: "Space Grotesk", data: bold, weight: 700, style: "normal" },
    ],
    headers: {
      "Cache-Control": incomplete ? "no-store" : CACHED,
      ...(new URL(request.url).searchParams.has(DOWNLOAD_PARAM) && {
        "Content-Disposition": `attachment; filename="${texts.card.fileName(retrospective.profile.login, SUPPORTED_YEAR)}"`,
      }),
    },
  });
}
