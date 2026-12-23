import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";

/** How to delete a BoP account, and what's deleted. Google Play links here from the store listing. */
export const metadata: Metadata = {
  title: "Delete your account — BoP",
  description: "How to delete your BoP account, and what is deleted.",
  alternates: { canonical: "/delete-account", languages: { en: "/delete-account", ko: "/delete-account/ko" } },
};

export default function DeleteAccountPage() {
  return <LegalPage lang="en" document="delete-account" />;
}
