import { NextResponse, type NextRequest } from "next/server";
import { canonicalRedirect } from "@/lib/retrospective/routes";

/**
 * Redireciona as variações do endereço de uma retrospectiva (ano não suportado,
 * maiúsculas ou "@" no username) para o endereço canônico antes de a página
 * começar a responder. Feito dentro da página, o redirecionamento sai no meio do
 * streaming, como 200 com um `meta refresh`: o navegador segue, mas os robôs do
 * X e do LinkedIn não, e o link colado ficaria sem a pré-visualização do card.
 */
export function proxy(request: NextRequest) {
  const [, year = "", username = ""] = request.nextUrl.pathname.split("/");
  const target = canonicalRedirect(year, username);
  if (!target) return NextResponse.next();

  const url = request.nextUrl.clone();
  url.pathname = target;
  return NextResponse.redirect(url);
}

/** Só a página da retrospectiva: dois segmentos, o primeiro com cara de ano. A imagem do card normaliza o username sozinha. */
export const config = { matcher: "/:year(\\d{4})/:username" };
