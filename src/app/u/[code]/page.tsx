import type { Metadata } from "next";
import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import CopyCodeButton from "./CopyCodeButton";

export const metadata: Metadata = {
  title: "You’re invited to BoP",
  description: "A friend invited you to BoP. Find people who share your interests, and actually meet them.",
  robots: { index: false, follow: false },
};

/**
 * TEMPORARY: null until BoP is on the stores. Then the App Store link, e.g.
 * "https://apps.apple.com/app/id1234567890", and true for Google Play.
 */
const appStoreLink: string | null = null;
const isOnGooglePlay = false;

/**
 * Google Play keeps `referrer` through the install, so the app finds the friend's code on its
 * first launch (Android's install referrer) and the new person counts as invited by them.
 */
function googlePlayLink(code: string) {
  return `https://play.google.com/store/apps/details?id=global.bop.app&referrer=${encodeURIComponent(`bop_code=${code}`)}`;
}

/**
 * bop.global/u/<code>: a friend's BoP Card or invite link. With the app installed, phones open
 * the app instead of this page. Without it, this shows the code to enter at signup and where to
 * get the app.
 */
export default function InvitePage({ params }: PageProps<"/u/[code]">) {
  return (
    <div className="legal-page">
      <header className="legal-nav">
        <Link href="/" aria-label="BoP home" className="legal-logo">
          <Image src="/bop-wordmark.png" alt="BoP" width={64} height={22} />
        </Link>
      </header>
      <main className="legal-body invite">
        <Suspense fallback={null}>
          <Invite params={params} />
        </Suspense>
      </main>
    </div>
  );
}

async function Invite({ params }: Pick<PageProps<"/u/[code]">, "params">) {
  const code = (await params).code.toLowerCase();
  // The same 8 letters and numbers as the app's codes.
  if (!/^[a-z2-9]{8}$/.test(code)) {
    return (
      <>
        <h1>This link doesn’t work</h1>
        <p>It may have been copied incompletely. Ask your friend to send it again.</p>
        <p lang="ko">링크가 올바르지 않습니다. 친구에게 다시 보내 달라고 해 주세요.</p>
      </>
    );
  }
  return (
    <>
      <h1>You’re invited to BoP</h1>
      <p>
        A friend invited you. Find people who share your interests or ambitions, and actually meet them.
      </p>
      <p lang="ko">친구가 BoP에 초대했어요.</p>

      <div className="invite-code">
        <p>
          When you sign up, enter your friend’s code so you’re connected straight away.
          <span lang="ko"> 가입할 때 친구의 코드를 입력하세요.</span>
        </p>
        <CopyCodeButton code={code} />
      </div>

      {appStoreLink || isOnGooglePlay ? (
        <div className="invite-stores">
          {appStoreLink && (
            <a className="invite-store-btn" href={appStoreLink}>
              Get BoP on the App Store
            </a>
          )}
          {isOnGooglePlay && (
            <a className="invite-store-btn" href={googlePlayLink(code)}>
              Get BoP on Google Play
            </a>
          )}
        </div>
      ) : (
        <p className="invite-soon">
          BoP is launching soon in Seoul. <Link href="/">Pre-sign up</Link> and keep this code for when it does.
        </p>
      )}
    </>
  );
}
