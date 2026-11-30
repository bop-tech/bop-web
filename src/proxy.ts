import { NextResponse, type NextRequest } from "next/server";

/**
 * bop.global/ follows the device language: Korean devices go to /ko, everyone else stays on English.
 * Choosing a language with the EN | 한국어 switch saves a `lang` cookie, which wins from then on.
 * Only the home page redirects; /ko and every other page are left alone.
 */
export function proxy(request: NextRequest) {
  const chosen = request.cookies.get("lang")?.value;
  const wantsKorean = chosen ? chosen === "ko" : prefersKorean(request.headers.get("accept-language"));
  if (!wantsKorean) return NextResponse.next();
  const url = request.nextUrl.clone();
  url.pathname = "/ko";
  return NextResponse.redirect(url, 307);
}

/** True when the browser's top language is Korean (e.g. "ko-KR,ko;q=0.9,en-US;q=0.8"). */
function prefersKorean(header: string | null) {
  if (!header) return false;
  let best = { lang: "", q: -1 };
  for (const part of header.split(",")) {
    const [tag, ...params] = part.trim().split(";");
    const qParam = params.find((p) => p.trim().startsWith("q="));
    const q = qParam ? Number(qParam.trim().slice(2)) : 1;
    if (Number.isFinite(q) && q > best.q) best = { lang: tag.trim().toLowerCase(), q };
  }
  return best.lang === "ko" || best.lang.startsWith("ko-");
}

export const config = {
  matcher: "/",
};
