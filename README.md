# bop-web

BoP onboarding / pre-sign-up site (Next.js App Router, TypeScript, Tailwind v4).

```bash
npm run dev     # http://localhost:3000
npm run build
```

## Where things live
- `src/app/page.tsx` — the landing page (night hero)
- `src/app/globals.css` — design tokens and page styles
- `src/components/PreSignUp.tsx` — "Pre-sign up" button + 4-step dialog (design preview: nothing is sent yet)
- `src/components/RotatingWord.tsx` — the rotating "Find someone for ___"
- `src/components/bop-night/` — the "living night" canvas hero (`engine.js`, ported from the prototype's `bop-entrance.js`)

## Hero media
The city plate is loaded from `public/bop-media/` (taken from the original prototype artifact):

- `seoul.mp4` — looping muted night video (~2.5 MB)
- `seoul.jpg` — poster / reduced-motion still (~150 KB)
