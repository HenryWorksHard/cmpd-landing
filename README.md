# CMPD landing page

https://cmpdcollective.com: the home page, the quiz, the program pages and
checkout, the injury form and the free guides. Next.js (App Router), React,
Tailwind v4, on Vercel. Merging to `main` puts it live.

This site has no database and no mail key. Everything it collects goes to the
CMPD app (https://app.cmpdcollective.com) with a shared secret.

## Where things are

| What | Where |
| --- | --- |
| Program names, prices, weeks | `app/programs.ts`, `app/program-content.ts` |
| Free guides: exercises, doses, words | `app/guides.ts` |
| Guide sign-up, guide page, picker | `app/guides/` |
| Injury form | `app/custom/`, `app/intake-form.ts` |
| Privacy policy | `app/privacy/policy.ts` |
| What each form posts to | `app/api/guide`, `app/api/intake`, `app/api/checkout` |

## Changing a free guide

1. Edit `app/guides.ts`.
2. Run `APP=<path to eddytrains-app> node scripts/guide-booklet.mts site`. It
   remakes the PDFs, the blurred and email pictures, and the app's copy of the
   exercises.
3. Put both live: this site and the app.

`node scripts/guide-booklet.mts review` makes the all-in-one booklet for review.

## Settings on Vercel

`INTAKE_SECRET` must match the app's. `GUIDE_ENDPOINT`, `INTAKE_ENDPOINT` and
`CHECKOUT_ENDPOINT` are only for testing against a local copy of the app.

## Working on it

```bash
npm install
npm run dev
npx tsc --noEmit
npx next build
```
