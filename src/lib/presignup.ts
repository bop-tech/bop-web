/**
 * Pre-sign-up form: options and validation shared by the browser form and the
 * server action, so both sides apply exactly the same rules.
 */

export type Mode = "business" | "pleasure" | "both";
export type Group = "b" | "p";
export type Field = "email" | "mode" | "tags" | "other" | "hometown" | "gender" | "fname" | "area" | "privacy" | "adult";

export type PreSignupInput = {
  email: string;
  mode: Mode | "";
  interests: string[];
  /** Free-text "Other" interest under each group (optional; "" when empty). */
  interestOther: Record<Group, string>;
  firstName: string;
  area: string;
  /** [Optional] "Where are you from?", free text ("" when empty). */
  hometown: string;
  /** [Optional] one of GENDERS, or "" when not picked. */
  gender: string;
  /** [Required] consent to collection and use of personal information (PIPA). */
  privacyConsent: boolean;
  /** [Required] 19 or older. */
  adult: boolean;
  /** [Optional] consent to BoP news and event emails (promotional). */
  marketingConsent: boolean;
};

export const STEPS = 4;
export const MAX_PICKS = 5;
export const MAX_NAME_LENGTH = 50;
export const MAX_OTHER_LENGTH = 60;
export const MAX_HOMETOWN_LENGTH = 60;

/** Tidy the "Other" interest: no control characters, single spaces, trimmed. */
export function cleanOther(v: string) {
  return v.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim();
}

export const KEY: Record<Mode, Group | "both"> = { business: "b", pleasure: "p", both: "both" };
export const LABEL = { b: "Business", p: "Pleasure", both: "Both" } as const;

export const INTERESTS: Record<Group, string[]> = {
  b: ["Startups", "Product & design", "Investing", "Marketing", "Tech & AI", "Career moves", "Freelancing", "Networking"],
  p: ["Running", "Cafés", "Food spots", "Live music", "Art & exhibitions", "Hiking", "Board games", "Photography", "Language exchange"],
};

export const MODES: { value: Mode; title: string; blurb: string; dot: string }[] = [
  { value: "business", title: "Business", blurb: "A shared ambition.", dot: "d-b" },
  { value: "pleasure", title: "Pleasure", blurb: "A shared interest.", dot: "d-p" },
  { value: "both", title: "Both", blurb: "See where it goes.", dot: "d-both" },
];

/** Gender options (optional). Stored in English; labels are translated in i18n. */
export const GENDERS = ["Male", "Female", "Other"];

export const AREAS = [
  "Gangnam / Yeoksam",
  "Seongsu",
  "Hongdae / Hapjeong / Yeonnam",
  "Itaewon / Hannam",
  "Jongno / Euljiro",
  "Yeouido",
  "Jamsil / Songpa",
  "Somewhere else in Seoul",
  "Not sure yet",
];

import { COPY, type Locale } from "@/lib/i18n";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function groupsFor(mode: Mode | ""): Group[] {
  if (!mode) return [];
  return mode === "both" ? ["b", "p"] : [KEY[mode] as Group];
}

export type StepError = { field: Field; msg: string };

/** Check one step of the form. Returns the first problem, or null if the step is fine. */
export function validateStep(step: number, d: PreSignupInput, locale: Locale = "en"): StepError | null {
  const e = COPY[locale].errors;
  if (step === 1) {
    const email = d.email.trim();
    if (!EMAIL_RE.test(email) || email.length > 254)
      return { field: "email", msg: e.email };
  }
  if (step === 2 && !MODES.some((m) => m.value === d.mode))
    return { field: "mode", msg: e.mode };
  if (step === 3) {
    const allowed = new Set(groupsFor(d.mode).flatMap((g) => INTERESTS[g]));
    // Only the "Other" boxes of the groups on screen count (Business, Pleasure, or both).
    const others = groupsFor(d.mode).map((g) => cleanOther(d.interestOther?.[g] ?? ""));
    if (d.interests.length === 0 && !others.some(Boolean)) return { field: "tags", msg: e.tagsNone };
    if (others.some((o) => o.length > MAX_OTHER_LENGTH)) return { field: "other", msg: e.otherLong(MAX_OTHER_LENGTH) };
    if (
      d.interests.length > MAX_PICKS ||
      new Set(d.interests).size !== d.interests.length ||
      !d.interests.every((v) => allowed.has(v))
    )
      return { field: "tags", msg: e.tagsMax(MAX_PICKS) };
  }
  if (step === 4) {
    const name = d.firstName.trim();
    if (!name) return { field: "fname", msg: e.name };
    if (name.length > MAX_NAME_LENGTH) return { field: "fname", msg: e.nameLong };
    if (cleanOther(d.hometown ?? "").length > MAX_HOMETOWN_LENGTH)
      return { field: "hometown", msg: e.hometownLong(MAX_HOMETOWN_LENGTH) };
    if (!AREAS.includes(d.area)) return { field: "area", msg: e.area };
    if ((d.gender ?? "") !== "" && !GENDERS.includes(d.gender)) return { field: "gender", msg: e.generic };
    if (d.privacyConsent !== true)
      return { field: "privacy", msg: e.privacy };
    if (d.adult !== true) return { field: "adult", msg: e.adult };
    if (typeof d.marketingConsent !== "boolean") return { field: "privacy", msg: e.generic };
  }
  return null;
}

/** Check the whole form, step by step. */
export function validateAll(d: PreSignupInput, locale: Locale = "en"): (StepError & { step: number }) | null {
  for (let step = 1; step <= STEPS; step++) {
    const err = validateStep(step, d, locale);
    if (err) return { ...err, step };
  }
  return null;
}
