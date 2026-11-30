import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";

export const metadata: Metadata = {
  title: "Privacy Policy — BoP",
  description: "How BoP Labs Co., Ltd. collects, uses and protects your personal information.",
  alternates: { canonical: "/privacy", languages: { en: "/privacy", ko: "/privacy/ko" } },
};

export default function PrivacyPage() {
  return <LegalPage lang="en" />;
}
