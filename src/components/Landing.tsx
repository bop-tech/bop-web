import type { CSSProperties } from "react";
import Image from "next/image";
import LangSwitch from "@/components/LangSwitch";
import BopNight from "@/components/bop-night/BopNight";
import PreSignUp from "@/components/PreSignUp";
import RotatingWord from "@/components/RotatingWord";
import { COPY, type Locale } from "@/lib/i18n";

/** `--i` staggers the rise-in animation when the intro is enabled. */
const rise = (i: number) => ({ "--i": i }) as CSSProperties;

/** The landing page, in English (/) or Korean (/ko). */
export default function Landing({ locale }: { locale: Locale }) {
  const t = COPY[locale];
  return (
    <section className="night" data-bop-night lang={locale}>
      <BopNight locale={locale} />
      <header className="nav" data-bop-rise style={rise(0)}>
        <Image src="/bop-wordmark.png" alt="BoP" width={76} height={26} priority />
        <LangSwitch locale={locale} />
      </header>
      <main className="hero">
        <div className="copy" data-bop-avoid>
          <div className="pill" data-bop-rise style={rise(1)}>
            <i />
            {t.pill}
          </div>
          <h1 data-bop-rise style={rise(2)}>
            {t.h1[0]}
            <br />
            {t.h1[1]} <strong>{t.h1[2]}</strong>
          </h1>
          <p className="find" data-bop-rise style={rise(3)}>
            {t.find.before && <span>{t.find.before}</span>}
            <RotatingWord locale={locale} />
            {t.find.after && <span>{t.find.after}</span>}
          </p>
          <p className="sub" data-bop-rise style={rise(4)}>
            {t.sub[0]}
            <br />
            {t.sub[1]}
          </p>
          <PreSignUp locale={locale} />
          <div className="hint" data-bop-rise style={rise(6)}>
            {t.hint}
          </div>
        </div>
      </main>
      <footer className="legal-foot" data-bop-avoid>
        {locale === "ko" ? (
          <>
            <a href="/privacy/ko">개인정보 처리방침</a>
            <a href="/privacy" lang="en">
              Privacy
            </a>
          </>
        ) : (
          <>
            <a href="/privacy">Privacy</a>
            <a href="/privacy/ko" lang="ko">
              개인정보 처리방침
            </a>
          </>
        )}
      </footer>
    </section>
  );
}
