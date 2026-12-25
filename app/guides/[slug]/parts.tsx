import Link from 'next/link';
import type { GuideExercise } from '../../guides';

// The pieces the guide pages share. The guide's own are drawn the same way as
// the PDF (scripts/guide-booklet.mts) so the two match.

export const picture = (e: GuideExercise) => `/guides/exercises/${e.image}.webp`;

export function Badge({ n, big = false }: { n: number; big?: boolean }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-lg bg-accent font-heading font-bold text-neutral-950 ${
        big ? 'h-9 min-w-9 px-2 text-base' : 'h-7 min-w-7 px-1.5 text-sm'
      }`}
    >
      {n}
    </span>
  );
}

/** What a visitor sees of a guide before they sign up. Nothing else about it may reach the page. */
export type Teaser = { slug: string; name: string; image: string };

/**
 * One exercise by name, the other three blurred and locked. No sets, reps or
 * other names, here or in the page's code: those come after the form.
 */
export function GuideTeaser({ teaser }: { teaser: Teaser }) {
  const tile = 'relative overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-900';
  return (
    <ul className="grid grid-cols-2 gap-3">
      <li className={tile}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/guides/exercises/${teaser.image}.webp`} alt="" width={1200} height={900} decoding="async" className="aspect-[4/3] w-full object-cover" />
        <p className="px-3.5 py-3 font-heading text-[15px] font-semibold leading-snug text-neutral-50">{teaser.name}</p>
      </li>
      {[1, 2, 3].map((n) => (
        <li key={n} className={tile}>
          <div className="relative">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/guides/locked/${teaser.slug}-${n}.webp`} alt="" width={480} height={360} decoding="async" className="aspect-[4/3] w-full object-cover" />
            <span aria-hidden className="absolute inset-0 flex items-center justify-center">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-black/60 text-accent ring-1 ring-white/10">
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="5" y="11" width="14" height="9" rx="2" />
                  <path d="M8 11V8a4 4 0 0 1 8 0v3" />
                </svg>
              </span>
            </span>
          </div>
          <p className="px-3.5 py-3 text-[15px] leading-snug text-neutral-400">In the free guide</p>
        </li>
      ))}
    </ul>
  );
}

/** What they get, without giving any of it away. */
export function GuideContents() {
  return (
    <ul className="space-y-2">
      {[
        'All four exercises, with the sets and reps',
        'How to do each one, and where you should feel it',
        'How often, and for how long',
        'The pain rule, so you know what is fine and what is not',
        'A PDF with a tick sheet for your first four sessions',
      ].map((item) => (
        <li key={item} className="flex gap-3 leading-relaxed text-neutral-300">
          <span aria-hidden className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
          {item}
        </li>
      ))}
    </ul>
  );
}

/** The way straight to the paid program, for anyone who would rather skip the free guide. */
export function ProgramLine({ slug, program, weeks, session }: { slug: string; program: string; weeks: number; session: string }) {
  return (
    <p className="text-sm text-neutral-400">
      Want the full {weeks} weeks now?{' '}
      <Link href={`/program/${slug}`} className="font-medium text-accent hover:underline">
        {program}, <span className="whitespace-nowrap">${session} a session</span>
      </Link>
    </p>
  );
}

/** The four exercises as small tiles: picture, number, name and dose. Only for the guide itself. */
export function ExerciseTiles({ exercises }: { exercises: GuideExercise[] }) {
  return (
    <ol className="grid gap-3 sm:grid-cols-2">
      {exercises.map((e, i) => (
        <li key={e.name}>
          <a
            href={`#exercise-${i + 1}`}
            className="flex items-center gap-3 rounded-2xl border border-neutral-800 bg-neutral-900 p-2.5 pr-4 transition-colors hover:border-accent/50"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={picture(e)}
              alt=""
              width={1200}
              height={900}
              decoding="async"
              className="h-[72px] w-24 shrink-0 rounded-xl object-cover sm:h-20 sm:w-[106px]"
            />
            <Badge n={i + 1} />
            <span className="min-w-0">
              <span className="block font-heading text-[15px] font-semibold leading-snug text-neutral-50">{e.name}</span>
              <span className="mt-0.5 block text-sm text-neutral-400">{e.dose}</span>
            </span>
          </a>
        </li>
      ))}
    </ol>
  );
}

const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

/** Two weeks, Monday and Thursday lit: what "twice a week, not back to back" looks like. */
export function TwoWeeks() {
  return (
    <div className="grid gap-1.5" aria-hidden>
      {[1, 2].map((w) => (
        <div key={w} className="grid grid-cols-[3.5rem_repeat(7,1fr)] items-center gap-1">
          <span className="text-xs text-neutral-400">Week {w}</span>
          {DAYS.map((d, i) => (
            <span
              key={i}
              className={`flex h-8 items-center justify-center rounded-md text-xs ${
                i === 0 || i === 3 ? 'bg-accent font-bold text-neutral-950' : 'bg-white/[0.06] text-neutral-500'
              }`}
            >
              {d}
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}

/** 0 to 10, with 0 to 4 lit: the pain rule as a picture. */
export function PainScale() {
  return (
    <div aria-hidden>
      <div className="grid grid-cols-11 gap-1">
        {Array.from({ length: 11 }, (_, n) => (
          <span
            key={n}
            className={`flex h-8 items-center justify-center rounded-md text-xs font-semibold ${
              n <= 4 ? 'bg-accent/90 text-neutral-950' : 'bg-[rgba(255,112,40,0.16)] text-orange-400'
            }`}
          >
            {n}
          </span>
        ))}
      </div>
      <div className="mt-1.5 flex justify-between text-xs text-neutral-400">
        <span>Fine to keep going</span>
        <span>Ease off</span>
      </div>
    </div>
  );
}

/** "4 holds of 30 seconds, light" -> 4 / holds of 30 seconds / light */
export function splitDose(dose: string) {
  const m = dose.match(/^(\d+) (.+?)(?:, (.+))?$/);
  return m ? { count: m[1], rest: m[2], extra: m[3] ?? '' } : { count: '', rest: dose, extra: '' };
}
