import type { Metadata } from "next";
import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { verifyUnsubscribeToken } from "@/lib/unsubscribe";
import UnsubscribeButton from "./UnsubscribeButton";

export const metadata: Metadata = {
  title: "Unsubscribe — BoP",
  robots: { index: false, follow: false },
};

/**
 * Opening the link never unsubscribes by itself (email security scanners open links
 * automatically); the person confirms with a button.
 */
export default function UnsubscribePage({ searchParams }: PageProps<"/unsubscribe">) {
  return (
    <div className="legal-page">
      <header className="legal-nav">
        <Link href="/" aria-label="BoP home" className="legal-logo">
          <Image src="/bop-wordmark.png" alt="BoP" width={64} height={22} />
        </Link>
      </header>
      <main className="legal-body unsub">
        <Suspense fallback={null}>
          <Unsubscribe searchParams={searchParams} />
        </Suspense>
      </main>
    </div>
  );
}

async function Unsubscribe({ searchParams }: Pick<PageProps<"/unsubscribe">, "searchParams">) {
  const t = (await searchParams).t;
  const token = typeof t === "string" ? t : "";
  if (!verifyUnsubscribeToken(token)) {
    return (
      <>
        <h1>This link doesn’t work</h1>
        <p>
          It may have been copied incompletely. To stop BoP emails, use the link in the email again, or write to{" "}
          <a href="mailto:tech@bop.global">tech@bop.global</a>.
        </p>
        <p lang="ko">링크가 올바르지 않습니다. 이메일의 수신거부 링크를 다시 눌러 주시거나 tech@bop.global로 연락해 주세요.</p>
      </>
    );
  }
  return (
    <>
      <h1>Stop emails from BoP?</h1>
      <p>You won’t get any more emails from BoP, including the launch announcement.</p>
      <p lang="ko">BoP의 이메일 수신을 거부하시겠습니까? 출시 안내를 포함한 모든 이메일이 더 이상 발송되지 않습니다.</p>
      <UnsubscribeButton token={token} />
    </>
  );
}
