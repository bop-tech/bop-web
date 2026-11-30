"use client";

import { useEffect } from "react";
import { startBopNight } from "./engine";

/**
 * Runs the "living night" canvas behind the closest `[data-bop-night]` section.
 * Renders nothing itself: the engine inserts its own canvas into the hero.
 */
export default function BopNight() {
  useEffect(() => {
    // Seoul only for now: pin the city and drop other-city hashes (e.g. #tokyo).
    if (/^#(tokyo|london|la|singapore)$/i.test(location.hash)) {
      history.replaceState(null, "", location.pathname + location.search);
    }
    const night = startBopNight({
      city: "seoul",
      autoplay: false, // skip the opening intro and show the page straight away
      media: "/bop-media/",
      avoid: "[data-bop-avoid], .nav img, .bop-loc",
    });
    return () => night.stop();
  }, []);

  return null;
}
