"use server";

import { createHash } from "node:crypto";
import { after } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { firestore } from "@/lib/firebase-admin";
import { cleanOther, groupsFor, validateAll, type Field, type PreSignupInput } from "@/lib/presignup";
import { PRIVACY_POLICY_VERSION } from "@/lib/legal";
import { sendWelcomeIfNeeded } from "@/lib/welcome-email";
import { COPY, isLocale } from "@/lib/i18n";

export type PreSignupResult = { ok: true } | { ok: false; error: string; field?: Field; step?: number };

const COLLECTION = "presignups";

/** Firestore "already exists" gRPC status code. */
const ALREADY_EXISTS = 6;

/**
 * Save a pre-sign-up to Firestore. Runs on the server only.
 * Everything from the browser is re-checked here, since anyone can call this endpoint directly.
 */
export async function submitPreSignup(raw: unknown): Promise<PreSignupResult> {
  const locale = isLocale((raw as { locale?: unknown } | null)?.locale) ? (raw as { locale: "en" | "ko" }).locale : "en";
  const e = COPY[locale].errors;
  const input = parse(raw);
  if (!input) return { ok: false, error: e.refresh };

  // Hidden "website" field: people never see it, bots tend to fill it. Pretend it worked.
  if (input.website) return { ok: true };

  const invalid = validateAll(input, locale);
  if (invalid) return { ok: false, error: invalid.msg, field: invalid.field, step: invalid.step };

  const email = input.email.trim().toLowerCase();
  const now = FieldValue.serverTimestamp();
  const data = {
    email,
    firstName: input.firstName.trim(),
    mode: input.mode,
    interests: input.interests,
    // "Other" text only for the groups that match the chosen mode.
    interestOtherBusiness: groupsFor(input.mode).includes("b") ? cleanOther(input.interestOther.b) : "",
    interestOtherPleasure: groupsFor(input.mode).includes("p") ? cleanOther(input.interestOther.p) : "",
    nationality: input.nationality,
    based: cleanOther(input.based),
    sex: input.sex,
    ageRange: input.ageRange,
    city: "seoul",
    source: "web",
    locale,
    ageConfirmed19Plus: true,
    // Consent records (proof of what was agreed, when, and to which policy version).
    // A repeat sign-up records the person's latest choices.
    privacyConsent: { agreed: true, at: now, policyVersion: PRIVACY_POLICY_VERSION },
    marketingConsent: { agreed: input.marketingConsent, at: now },
    // Signing up (again) is a fresh request for emails, so it clears an earlier unsubscribe.
    unsubscribedAt: null,
  };

  // One document per email, so signing up twice updates the entry instead of duplicating it.
  // The ID is a hash: emails can contain characters Firestore IDs don't allow (e.g. "/").
  const docId = createHash("sha256").update(email).digest("hex");
  let ref;
  try {
    ref = firestore().collection(COLLECTION).doc(docId);
    await ref.create({ ...data, createdAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp() });
  } catch (err) {
    if (!ref || (err as { code?: number }).code !== ALREADY_EXISTS) {
      console.error("[presignup] Firestore write failed", err);
      return { ok: false, error: e.saveFailed };
    }
    try {
      // Drop the pre-2026-11-30 combined "19+ and launch emails" flag in favour of the records above.
      await ref.set({ ...data, launchEmailsConsent: FieldValue.delete(), interestOther: FieldValue.delete(), area: FieldValue.delete(), updatedAt: FieldValue.serverTimestamp() }, { merge: true });
    } catch (err2) {
      console.error("[presignup] Firestore update failed", err2);
      return { ok: false, error: e.saveFailed };
    }
  }
  // Welcome email goes out after the response, so the form never waits on email delivery.
  after(() => sendWelcomeIfNeeded(docId));
  return { ok: true };
}

/** Accept only the expected shape and types; anything else is rejected. */
function parse(raw: unknown): (PreSignupInput & { website: string }) | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const str = (v: unknown) => (typeof v === "string" ? v : null);
  const email = str(r.email), mode = str(r.mode), firstName = str(r.firstName);
  const website = str(r.website ?? "");
  if (email === null || mode === null || firstName === null || website === null) return null;
  if (!Array.isArray(r.interests) || !r.interests.every((v) => typeof v === "string")) return null;
  const o = (r.interestOther ?? {}) as Record<string, unknown>;
  if (typeof o !== "object" || o === null) return null;
  const otherB = str(o.b ?? ""), otherP = str(o.p ?? "");
  if (otherB === null || otherP === null) return null;
  const nationality = str(r.nationality ?? ""), based = str(r.based ?? ""), sex = str(r.sex ?? ""), ageRange = str(r.ageRange ?? "");
  if (nationality === null || based === null || sex === null || ageRange === null) return null;
  if (typeof r.adult !== "boolean" || typeof r.privacyConsent !== "boolean" || typeof r.marketingConsent !== "boolean") return null;
  return {
    email: email.slice(0, 320),
    mode: mode as PreSignupInput["mode"],
    interests: r.interests.slice(0, 20) as string[],
    interestOther: { b: otherB.slice(0, 500), p: otherP.slice(0, 500) },
    firstName: firstName.slice(0, 200),
    nationality: nationality.slice(0, 10),
    based: based.slice(0, 500),
    sex: sex.slice(0, 20),
    ageRange: ageRange.slice(0, 20),
    privacyConsent: r.privacyConsent,
    adult: r.adult,
    marketingConsent: r.marketingConsent,
    website,
  };
}
