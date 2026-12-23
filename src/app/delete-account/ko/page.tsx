import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";

export const metadata: Metadata = {
  title: "계정 삭제 — BoP",
  description: "BoP 계정을 삭제하는 방법과 삭제되는 정보",
  alternates: { canonical: "/delete-account/ko", languages: { en: "/delete-account", ko: "/delete-account/ko" } },
};

export default function DeleteAccountKoPage() {
  return <LegalPage lang="ko" document="delete-account" />;
}
