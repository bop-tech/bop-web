/**
 * Pre-sign-up form: options and validation shared by the browser form and the
 * server action, so both sides apply exactly the same rules.
 */

export type Mode = "business" | "pleasure" | "both";
export type Group = "b" | "p";
export type Field = "email" | "mode" | "tags" | "fname" | "area" | "privacy" | "adult";

export type PreSignupInput = {
  email: string;
  mode: Mode | "";
  interests: string[];
  firstName: string;
  area: string;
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

export const KEY: Record<Mode, Group | "both"> = { business: "b", pleasure: "p", both: "both" };
export const LABEL = { b: "Business", p: "Pleasure", both: "Both" } as const;

export const INTERESTS: Record<Group, string[]> = {
  b: ["Startups", "Product & design", "Investing", "Marketing", "Tech & AI", "Career moves", "Freelancing", "Language exchange"],
  p: ["Running", "Cafés", "Food spots", "Live music", "Art & exhibitions", "Hiking", "Board games", "Photography"],
};

export const MODES: { value: Mode; title: string; blurb: string; dot: string }[] = [
  { value: "business", title: "Business", blurb: "A shared ambition.", dot: "d-b" },
  { value: "pleasure", title: "Pleasure", blurb: "A shared interest.", dot: "d-p" },
  { value: "both", title: "Both", blurb: "See where it goes.", dot: "d-both" },
];

export const AREAS = [
  "Gangnam / Yeoksam",
  "Seongsu",
  "Hongdae / Hapjeong / Yeonnam",
  "Itaewon / Hannam",
  "Jongno / Euljiro",
  "Yeouido",
  "Jamsil / Songpa",
  "Somewhere else in Seoul",
  "Not in Seoul yet",
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function groupsFor(mode: Mode | ""): Group[] {
  if (!mode) return [];
  return mode === "both" ? ["b", "p"] : [KEY[mode] as Group];
}

export type StepError = { field: Field; msg: string };

/** Check one step of the form. Returns the first problem, or null if the step is fine. */
export function validateStep(step: number, d: PreSignupInput): StepError | null {
  if (step === 1) {
    const email = d.email.trim();
    if (!EMAIL_RE.test(email) || email.length > 254)
      return { field: "email", msg: "Enter a valid email address, like you@example.com." };
  }
  if (step === 2 && !MODES.some((m) => m.value === d.mode))
    return { field: "mode", msg: "Pick Business, Pleasure or Both." };
  if (step === 3) {
    const allowed = new Set(groupsFor(d.mode).flatMap((g) => INTERESTS[g]));
    if (d.interests.length === 0) return { field: "tags", msg: "Pick at least one thing you’re into." };
    if (
      d.interests.length > MAX_PICKS ||
      new Set(d.interests).size !== d.interests.length ||
      !d.interests.every((v) => allowed.has(v))
    )
      return { field: "tags", msg: `Pick up to ${MAX_PICKS} from the list.` };
  }
  if (step === 4) {
    const name = d.firstName.trim();
    if (!name) return { field: "fname", msg: "Add your first name." };
    if (name.length > MAX_NAME_LENGTH) return { field: "fname", msg: "That name is a bit long. Try a shorter one." };
    if (!AREAS.includes(d.area)) return { field: "area", msg: "Choose the area where you’ll mostly meet." };
    if (d.privacyConsent !== true)
      return { field: "privacy", msg: "Please agree to the collection and use of your personal information to pre-sign up." };
    if (d.adult !== true) return { field: "adult", msg: "Please confirm you’re 19 or older." };
    if (typeof d.marketingConsent !== "boolean") return { field: "privacy", msg: "Something went wrong. Please refresh and try again." };
  }
  return null;
}

/** Check the whole form, step by step. */
export function validateAll(d: PreSignupInput): (StepError & { step: number }) | null {
  for (let step = 1; step <= STEPS; step++) {
    const err = validateStep(step, d);
    if (err) return { ...err, step };
  }
  return null;
}
