import Image from "next/image";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { readLegalDocument, type LegalDocument, type PolicyLang } from "@/lib/legal";

/** Where each document lives: English at the path, Korean at the path + "/ko". */
const PATH: Record<LegalDocument, string> = {
  "privacy-policy": "/privacy",
  "delete-account": "/delete-account",
};

const SWITCH: Record<PolicyLang, { suffix: string; label: string; lang: PolicyLang }> = {
  en: { suffix: "/ko", label: "한국어", lang: "ko" },
  ko: { suffix: "", label: "English", lang: "en" },
};

/** Renders an approved legal document (Markdown) on a light, readable page. */
export default async function LegalPage({
  lang,
  document = "privacy-policy",
}: {
  lang: PolicyLang;
  document?: LegalDocument;
}) {
  const markdown = await readLegalDocument(document, lang);
  const other = { ...SWITCH[lang], href: PATH[document] + SWITCH[lang].suffix };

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
