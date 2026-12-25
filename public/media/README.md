# Artwork for the landing page

- `app/` holds the phone screenshots on the home page (`app/page.tsx`,
  `app/_components/PhoneFan.tsx`). To change one, replace the file and keep its name.
- `guide-<id>-<n>.mp4` (optional) plays in place of the picture for exercise n
  (1 to 4) of that free guide, e.g. `guide-knee-1.mp4` is the wall sit. Nothing
  to change in the code: add the file and it shows. Shape 4:5, silent loop, 5 to
  10 seconds, under about 4 MB. Until a file exists the picture shows.

The guide pictures, PDFs and email images are in `public/guides/`. They are
made by `scripts/guide-booklet.mts`, so change `app/guides.ts` and run it
instead of editing them by hand.
