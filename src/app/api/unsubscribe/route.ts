import { unsubscribe, verifyUnsubscribeToken } from "@/lib/unsubscribe";

/**
 * One-click unsubscribe (RFC 8058). Mail apps like Gmail POST here when someone clicks their
 * built-in "Unsubscribe" button; emails point to it in the List-Unsubscribe header.
 */
export async function POST(request: Request) {
  const id = verifyUnsubscribeToken(new URL(request.url).searchParams.get("t"));
  if (!id) return new Response("Invalid unsubscribe link.", { status: 400 });
  try {
    await unsubscribe(id);
    return new Response("Unsubscribed.", { status: 200 });
  } catch (err) {
    console.error("[unsubscribe] one-click failed", err);
    return new Response("Please try again later.", { status: 500 });
  }
}

/** A GET here (e.g. someone opening the header URL) goes to the confirmation page instead. */
export async function GET(request: Request) {
  const url = new URL(request.url);
  return Response.redirect(new URL(`/unsubscribe?t=${encodeURIComponent(url.searchParams.get("t") ?? "")}`, url), 303);
}
