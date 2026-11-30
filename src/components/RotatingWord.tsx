"use client";

import { useEffect, useState } from "react";

// Blue = leans Business, pink = Pleasure (the same colours as the Business / Pleasure dots).
const BIZ = "#5AA2DE";
const PLE = "#F46AA6";

const WORDS: [text: string, color: string][] = [
  ["a football match at the pub", PLE],
  ["a coffee chat", BIZ],
  ["a quick run", PLE],
  ["a brunch on Sunday", PLE],
  ["a workout session", PLE],
  ["a basketball game", PLE],
  ["a creative collaboration", BIZ],
];

/** The rotating end of "Find someone for ___". */
export default function RotatingWord() {
  const [index, setIndex] = useState(0);
  const [out, setOut] = useState(false);

  useEffect(() => {
    let swap: ReturnType<typeof setTimeout>;
    const timer = setInterval(() => {
      setOut(true);
      swap = setTimeout(() => {
        setIndex((i) => (i + 1) % WORDS.length);
        setOut(false);
      }, 350);
    }, 2600);
    return () => {
      clearInterval(timer);
      clearTimeout(swap);
    };
  }, []);

  const [text, color] = WORDS[index];
  return (
    <span className={out ? "rot out" : "rot"} style={{ color }}>
      {text}
    </span>
  );
}
