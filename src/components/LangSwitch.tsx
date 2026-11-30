"use client";

import Link from "next/link";
import type { Locale } from "@/lib/i18n";

const ONE_YEAR = 60 * 60 * 24 * 365;

/**
 * EN | 한국어. No prefetch (the redirect on / depends on the cookie set on click), and the choice is saved in a cookie so the
 * device-language redirect on bop.global/ doesn't override it next time.
 */
export default function LangSwitch({ locale }: { locale: Locale }) {
  const remember = (lang: Locale) => {
    document.cookie = `lang=${lang}; path=/; max-age=${ONE_YEAR}; samesite=lax`;
  };
  return (
    <nav className="lang" aria-label="Language">
      <Link href="/" prefetch={false} lang="en" hrefLang="en" aria-current={locale === "en" ? "true" : undefined} onClick={() => remember("en")}>
        EN
      </Link>
      <Link href="/ko" prefetch={false} lang="ko" hrefLang="ko" aria-current={locale === "ko" ? "true" : undefined} onClick={() => remember("ko")}>
        한국어
      </Link>
    </nav>
  );
}
