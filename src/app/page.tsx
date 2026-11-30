import type { CSSProperties } from "react";
import Image from "next/image";
import BopNight from "@/components/bop-night/BopNight";
import PreSignUp from "@/components/PreSignUp";
import RotatingWord from "@/components/RotatingWord";

/** `--i` staggers the rise-in animation when the intro is enabled. */
const rise = (i: number) => ({ "--i": i }) as CSSProperties;

export default function Home() {
  return (
    <section className="night" data-bop-night>
      <BopNight />
      <header className="nav" data-bop-rise style={rise(0)}>
        <Image src="/bop-wordmark.png" alt="BoP" width={64} height={22} priority />
      </header>
      <main className="hero">
        <div className="copy" data-bop-avoid>
          <div className="pill" data-bop-rise style={rise(1)}>
            <i />
            Launching in Seoul
          </div>
          <h1 data-bop-rise style={rise(2)}>
            Work , Fun
            <br />
            or <strong>Both</strong>
          </h1>
          <p className="find" data-bop-rise style={rise(3)}>
            Find someone for <RotatingWord />
          </p>
          <p className="sub" data-bop-rise style={rise(4)}>
            Meet people who share your interests
            <br />
            or ambitions, and actually meet them.
          </p>
          <PreSignUp />
          <div className="hint" data-bop-rise style={rise(6)}>
            Tap the city to BoP two people.
          </div>
        </div>
      </main>
      <footer className="legal-foot" data-bop-avoid>
        <a href="/privacy">Privacy</a>
        <a href="/privacy/ko" lang="ko">
          개인정보 처리방침
        </a>
      </footer>
    </section>
  );
}
