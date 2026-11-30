# Spare city media (not deployed)

Night city plates for cities BoP hasn't launched in yet, from the original prototype artifact.
They live outside `public/` on purpose, so they aren't shipped with the site.

To turn a city on:
1. Copy its `<city>.mp4` and `<city>.jpg` into `public/bop-media/`.
2. Change `city: "seoul"` in `src/components/bop-night/BopNight.tsx` (and the hash filter above it).
   The engine already has copy and plans for: `tokyo`, `london`, `la`, `singapore`.
