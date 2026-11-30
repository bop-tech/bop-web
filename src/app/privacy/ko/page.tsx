import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";

export const metadata: Metadata = {
  title: "개인정보 처리방침 — BoP",
  description: "주식회사 비오피랩스의 개인정보 처리방침",
  alternates: { canonical: "/privacy/ko", languages: { en: "/privacy", ko: "/privacy/ko" } },
};

export default function PrivacyKoPage() {
  return <LegalPage lang="ko" />;
}
