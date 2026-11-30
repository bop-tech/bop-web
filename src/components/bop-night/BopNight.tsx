"use client";

import { useEffect } from "react";
import { startBopNight } from "./engine";
import { COPY, type Locale } from "@/lib/i18n";

/**
 * Runs the "living night" canvas behind the closest `[data-bop-night]` section.
 * Renders nothing itself: the engine inserts its own canvas into the hero.
 */
export default function BopNight({ locale = "en" }: { locale?: Locale }) {
  useEffect(() => {
    // Seoul only for now: pin the city and drop other-city hashes (e.g. #tokyo).
    if (/^#(tokyo|london|la|singapore)$/i.test(location.hash)) {
      history.replaceState(null, "", location.pathname + location.search);
    }
    const night = startBopNight({
      city: "seoul",
      autoplay: false, // skip the opening intro and show the page straight away
      media: "/bop-media/",
      avoid: "[data-bop-avoid], .nav img, .nav .lang, .bop-loc",
      cityName: COPY[locale].night.cityName,
      labels: COPY[locale].night.labels,
      plans: COPY[locale].night.plans,
    });
    return () => night.stop();
  }, [locale]);

  return null;
}
