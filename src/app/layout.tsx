import type { Metadata, Viewport } from "next";
import { Afacad_Flux, Manrope } from "next/font/google";
import "./globals.css";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
});

const afacadFlux = Afacad_Flux({
  variable: "--font-afacad-flux",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: "BoP — Work, fun, or both.",
  description:
    "Meet people who share your interests or ambitions, and actually meet them. Pre-sign up for the BoP launch in Seoul.",
  alternates: { languages: { en: "/", ko: "/ko" } },
};

export const viewport: Viewport = {
  themeColor: "#0A0A12",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${manrope.variable} ${afacadFlux.variable}`}>
      <body>{children}</body>
    </html>
  );
}
