import Image from "next/image";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { readPrivacyPolicy, type PolicyLang } from "@/lib/legal";

const SWITCH: Record<PolicyLang, { href: string; label: string; lang: PolicyLang }> = {
  en: { href: "/privacy/ko", label: "한국어", lang: "ko" },
  ko: { href: "/privacy", label: "English", lang: "en" },
};

/** Renders an approved policy document (Markdown) on a light, readable page. */
export default async function LegalPage({ lang }: { lang: PolicyLang }) {
  const markdown = await readPrivacyPolicy(lang);
  const other = SWITCH[lang];

  return (
    <div className="legal-page" lang={lang}>
      <header className="legal-nav">
        <Link href="/" aria-label="BoP home" className="legal-logo">
          <Image src="/bop-wordmark.png" alt="BoP" width={64} height={22} />
        </Link>
        <Link href={other.href} hrefLang={other.lang} lang={other.lang} className="legal-switch">
          {other.label}
        </Link>
      </header>
      <article className="legal-body">
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={{
            // Wide tables scroll sideways on phones instead of breaking the page width.
            table: (props) => (
              <div className="legal-table">
                <table {...props} />
              </div>
            ),
          }}
        >
          {markdown}
        </ReactMarkdown>
      </article>
    </div>
  );
}
