import type { Metadata } from "next";
// Hangul font, self-hosted. Only the character ranges a page actually uses are downloaded.
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import Landing from "@/components/Landing";
import { COPY } from "@/lib/i18n";

export const metadata: Metadata = {
  title: COPY.ko.meta.title,
  description: COPY.ko.meta.description,
  alternates: { canonical: "/ko", languages: { en: "/", ko: "/ko" } },
};

export default function HomeKo() {
  return <Landing locale="ko" />;
}
