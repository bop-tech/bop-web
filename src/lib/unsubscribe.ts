import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";
import { FieldValue } from "firebase-admin/firestore";
import { firestore } from "@/lib/firebase-admin";

/**
 * Unsubscribe links: `<presignup id>.<signature>`. bop-admin signs them when sending; this site
 * verifies them, so nobody can unsubscribe someone else by editing a link.
 * Must match bop-admin/src/lib/unsubscribe-token.ts and use the same EMAIL_UNSUBSCRIBE_SECRET.
 */

const ID_RE = /^[a-f0-9]{64}$/;

function signature(id: string) {
  const secret = process.env.EMAIL_UNSUBSCRIBE_SECRET;
  if (!secret) throw new Error("EMAIL_UNSUBSCRIBE_SECRET is not set.");
  return createHmac("sha256", secret).update(`unsubscribe:${id}`).digest("base64url");
}

/** Token for this pre-sign-up (used in emails this site sends, e.g. the welcome email). */
export function unsubscribeToken(id: string) {
  return `${id}.${signature(id)}`;
}

/** The pre-sign-up ID a token belongs to, or null if the token is malformed or forged. */
export function verifyUnsubscribeToken(token: unknown): string | null {
  if (typeof token !== "string" || token.length > 200) return null;
  const [id, sig] = token.split(".");
  if (!id || !sig || !ID_RE.test(id)) return null;
  const expected = Buffer.from(signature(id));
  const given = Buffer.from(sig);
  return given.length === expected.length && timingSafeEqual(given, expected) ? id : null;
}

/**
 * Stop all BoP emails to this person: records when they unsubscribed and withdraws news consent.
 * A link for an entry that no longer exists is treated as done (there's nothing left to email).
 */
export async function unsubscribe(id: string) {
  const ref = firestore().collection("presignups").doc(id);
  const now = FieldValue.serverTimestamp();
  try {
    await ref.update({ unsubscribedAt: now, marketingConsent: { agreed: false, at: now }, updatedAt: now });
  } catch (err) {
    if ((err as { code?: number }).code !== 5 /* NOT_FOUND */) throw err;
  }
}
