# Cyrillic Character Detector

Next.js app that spots homograph attacks: domains that look normal but use letters from
another alphabet (e.g. the Cyrillic "а", U+0430, in place of the Latin "a").

The analysis runs entirely in the browser. There is no API and the pasted text is never sent.

## Screenshots

| Home | A fake "a" in a link |
| --- | --- |
| ![Empty home page with example buttons](docs/screenshots/01-home.png) | ![Cyrillic "a" highlighted inside https://apple.com](docs/screenshots/02-fake-a.png) |

| Whole word in Cyrillic | Punycode label decoded |
| --- | --- |
| ![Word made entirely of Cyrillic lookalikes](docs/screenshots/03-all-cyrillic.png) | ![xn-- label decoded and analyzed](docs/screenshots/04-punycode.png) |

| Invisible character | Normal address |
| --- | --- |
| ![Zero-width space inside paypal.com](docs/screenshots/05-invisible-character.png) | ![Clean result for https://google.com](docs/screenshots/06-normal.png) |

| Fullwidth letters, fake slash and direction override | Mobile |
| --- | --- |
| ![Fullwidth letters, fake slash and right-to-left override](docs/screenshots/07-fullwidth-slash-bidi.png) | ![Mobile layout](docs/screenshots/08-mobile.png) |

| Cookie consent banner | Cookie settings link |
| --- | --- |
| ![Consent banner with Accept and Reject](docs/screenshots/09-cookie-consent-banner.png) | ![Cookie settings link after a choice](docs/screenshots/10-cookie-settings-link.png) |

## Analytics

Google Analytics 4 is loaded only when `NEXT_PUBLIC_GA_ID` holds a measurement ID (`G-XXXXXXXXXX`)
and the visitor accepts the consent banner. The choice is kept in the browser and can be changed
with "Cookie settings".

The privacy notice lives at `/privacy`. The controller name and contact e-mail it shows are in
`lib/siteMetadata.ts`.

It collects page usage and sets cookies, plus two events: `text_pasted` (no parameters) and
`example_selected` (which example button). The pasted text, and anything derived from it, is not sent.

The ID is read at build time. Locally, add it to `.env.local`; on Vercel, add it to the project's
environment variables and redeploy.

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
in the project folder. The only environment variable is the optional `NEXT_PUBLIC_GA_ID`.
