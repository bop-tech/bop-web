import "server-only";

import { readFile } from "node:fs/promises";
import path from "node:path";
import { cacheLife } from "next/cache";

/**
 * Version of the privacy policy that pre-sign-ups consent to. Stored with each consent record.
 * Bump it (and the effective date in docs/legal/*.md) whenever the policy changes.
 */
export const PRIVACY_POLICY_VERSION = "2026-12-27";

export type PolicyLang = "en" | "ko";

/** The documents in docs/legal, each as <name>.<lang>.md. */
export type LegalDocument = "privacy-policy" | "delete-account";

/**
 * A document's text, read from docs/legal/<document>.<lang>.md (the single source of truth:
 * editing that file changes the page on the next deploy). Cached until the next deploy;
 * next.config.ts bundles the files so a later re-render on the server can still read them.
 */
export async function readLegalDocument(document: LegalDocument, lang: PolicyLang): Promise<string> {
  "use cache";
  cacheLife("max");
  return readFile(path.join(process.cwd(), "docs", "legal", `${document}.${lang}.md`), "utf8");
}
