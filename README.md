# Cyrillic Character Detector

Next.js app that spots homograph attacks: domains that look normal but use letters from
another alphabet (e.g. the Cyrillic "а", U+0430, in place of the Latin "a").

The analysis runs entirely in the browser. There is no API and the pasted text is never sent.

## What it detects

- Cyrillic, Greek, Armenian and Cherokee, highlighting mixtures with Latin letters
- Whole words in another alphabet that imitate Latin
- Invisible and direction-reversing characters
- Fullwidth and styled letters, and fake slashes
- Punycode labels (`xn--`), decoded and analyzed

## Limitations

- The lookalike list (`lib/detect.ts`) covers the common cases, not the whole Unicode
  confusables table.
- It does not detect swaps within ASCII itself (`rn`/`m`, `1`/`l`, `0`/`O`).
- Letters from other alphabets are flagged, but without saying which Latin character they imitate.

## Running

Requires Node 22.18 or newer.

```bash
npm install
npm run dev    # http://localhost:3000
npm run lint
npm test       # tests with coverage (80% minimum per file)
npm run build
```

## Deploying to Vercel

Push the repository to GitHub and import it at https://vercel.com/new, or run `npx vercel`
in the project folder. No environment variables or extra configuration are needed.
