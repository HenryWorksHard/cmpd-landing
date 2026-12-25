import type { GuideExercise } from '../../guides';

// The pieces of a guide that the sign-up page and the guide page share, drawn
// the same way as the PDF (scripts/guide-booklet.mts) so the three match.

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

/**
 * The four exercises as small tiles: picture, number, name and dose.
 * `aside` is for a narrow column beside a form: one tile per row there.
 */
export function ExerciseTiles({ exercises, link = false, aside = false }: { exercises: GuideExercise[]; link?: boolean; aside?: boolean }) {
  return (
    <ol className={`grid gap-3 sm:grid-cols-2 ${aside ? 'lg:grid-cols-1' : ''}`}>
      {exercises.map((e, i) => {
        const inner = (
          <>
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
          </>
        );
        const cls = 'flex items-center gap-3 rounded-2xl border border-neutral-800 bg-neutral-900 p-2.5 pr-4';
        return (
          <li key={e.name}>
            {link ? (
              <a href={`#exercise-${i + 1}`} className={`${cls} transition-colors hover:border-accent/50`}>
                {inner}
              </a>
            ) : (
              <div className={cls}>{inner}</div>
            )}
          </li>
        );
      })}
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
