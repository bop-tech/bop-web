"use client";

import { useEffect, useState } from "react";

const WORDS: [text: string, color: string][] = [
  ["a coffee chat", "#5AA2DE"],
  ["a run by the river", "#F46AA6"],
  ["a portfolio swap", "#5AA2DE"],
  ["a karaoke night", "#F46AA6"],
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
