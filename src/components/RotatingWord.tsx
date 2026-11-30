"use client";

import { useEffect, useState } from "react";
import { COPY, type Locale } from "@/lib/i18n";

// Blue = leans Business, pink = Pleasure (the same colours as the Business / Pleasure dots).
const BIZ = "#5AA2DE";
const PLE = "#F46AA6";

/** The rotating end of "Find someone for ___". */
export default function RotatingWord({ locale = "en" }: { locale?: Locale }) {
  const words = COPY[locale].words;
  const [index, setIndex] = useState(0);
  const [out, setOut] = useState(false);

  useEffect(() => {
    let swap: ReturnType<typeof setTimeout>;
    const timer = setInterval(() => {
      setOut(true);
      swap = setTimeout(() => {
        setIndex((i) => (i + 1) % words.length);
        setOut(false);
      }, 350);
    }, 2600);
    return () => {
      clearInterval(timer);
      clearTimeout(swap);
    };
  }, [words.length]);

  const [text, kind] = words[index % words.length];
  const color = kind === "b" ? BIZ : PLE;
  return (
    <span className={out ? "rot out" : "rot"} style={{ color }}>
      {text}
    </span>
  );
}
