import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Nav from '../../../_components/Nav';
import BuyButton from '../../../program/[slug]/BuyButton';
import { programs, getProgram, perSession, sessionCount } from '../../../programs';
import { contentFor } from '../../../program-content';
import { guideFor, PAIN_RULE, STOP_RULE } from '../../../guides';
import { MEDICAL_DISCLAIMER } from '../../../site';
import { Badge, ExerciseTiles, PainScale, TwoWeeks, picture, splitDose } from '../parts';
import ExerciseVisual from './ExerciseVisual';
import SentNote from './SentNote';

// The guide itself. The sign-up sends people here (with ?sent=1), and the
// first email links back to it so it is easy to find again.
//
// Not secret: it is the same page for everyone and the address is in every
// guide email. It is kept out of search so the sign-up page is the way in.
//
// Laid out like the PDF (scripts/guide-booklet.mts, which also prints the file
// behind "Save the PDF"), and both read app/guides.ts, so they always agree.

export function generateStaticParams() {
  return programs.filter((p) => guideFor(p.id)).map((p) => ({ slug: p.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const g = guideFor(slug);
  return {
    title: g ? `CMPD | ${g.title}` : 'CMPD | Free guide',
    robots: { index: false, follow: false },
  };
}

const card = 'rounded-3xl border border-neutral-800 bg-neutral-900';

function Dot({ tone = 'accent' }: { tone?: 'accent' | 'muted' | 'warn' }) {
  const bg = tone === 'accent' ? 'bg-accent' : tone === 'warn' ? 'bg-orange-400' : 'bg-neutral-500';
  return <span aria-hidden className={`mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full ${bg}`} />;
}

export default async function GuidePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const program = getProgram(slug);
  const guide = guideFor(slug);
  const content = contentFor(slug);
  if (!program || !guide || !content) notFound();

  return (
    <div className="min-h-screen text-neutral-50">
      <Nav />

      <main className="mx-auto max-w-5xl px-5 pb-24 pt-28 sm:px-6 sm:pt-32">
        <div className="max-w-3xl">
          <SentNote />
          <p className="text-sm font-medium text-accent">From {program.name}, week one</p>
          <h1 className="mt-3 text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
            {guide.title}
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-neutral-300">{guide.intro}</p>

          <a
            href={`/guides/${program.id}.pdf`}
            download
            className="mt-6 inline-flex items-center gap-2.5 rounded-full bg-white/10 py-3 pl-4 pr-5 text-sm font-semibold text-neutral-50 ring-1 ring-inset ring-white/10 transition-colors hover:bg-white/15"
          >
            <svg viewBox="0 0 20 20" aria-hidden className="h-4 w-4 text-accent">
              <path
                d="M10 3v10m0 0l-4-4m4 4l4-4M4 16h12"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Save the PDF
            <span className="font-normal text-neutral-400">with a tick sheet</span>
          </a>

          {/* For anyone ready now: seen on the first screen, blocks nothing.
              The full pitch is at the end, after the exercises. */}
          <p className="mt-5 text-sm text-neutral-400">
            Want the full {program.weeks} weeks now?{' '}
            <Link href={`/program/${program.id}`} className="font-medium text-accent hover:underline">
              {program.name}, <span className="whitespace-nowrap">${perSession(program)} a session</span>
            </Link>
          </p>
        </div>

        <section className="mt-12">
          <h2 className="text-xl font-bold sm:text-2xl">The four exercises</h2>
          <div className="mt-4">
            <ExerciseTiles exercises={guide.exercises} link />
          </div>
        </section>

        <section className={`${card} mt-5 p-5 sm:p-6`}>
          <h2 className="text-lg font-bold">Do not start this if</h2>
          <ul className="mt-3 space-y-2">
            {content.notFor.map((item) => (
              <li key={item} className="flex gap-3 leading-relaxed text-neutral-300">
                <Dot tone="warn" />
                {item}
              </li>
            ))}
          </ul>
          <p className="mt-4 rounded-2xl border border-orange-400/50 bg-orange-400/[0.08] px-4 py-3 leading-relaxed text-neutral-50">
            {STOP_RULE}
          </p>
        </section>

        <div className="mt-5 grid gap-5 md:grid-cols-2">
          <section className={`${card} p-5 sm:p-6`}>
            <h2 className="text-lg font-bold">How often</h2>
            <div className="mt-4">
              <TwoWeeks />
            </div>
            <p className="mt-4 leading-relaxed text-neutral-300">{guide.howOften}</p>
            <p className="mt-2 text-sm text-neutral-500">
              Monday and Thursday shown. Any two days with at least two days between them work.
            </p>
          </section>
          <section className={`${card} p-5 sm:p-6`}>
            <h2 className="text-lg font-bold">How much it should hurt</h2>
            <div className="mt-4">
              <PainScale />
            </div>
            <p className="mt-4 leading-relaxed text-neutral-300">{PAIN_RULE}</p>
          </section>
        </div>

        <section className="mt-14">
          <h2 className="text-2xl font-bold sm:text-3xl">How to do them</h2>
          <ol className="mt-6 space-y-5">
            {guide.exercises.map((ex, i) => {
              const d = splitDose(ex.dose);
              return (
                <li key={ex.name} id={`exercise-${i + 1}`} className={`${card} scroll-mt-28 p-4 sm:p-6`}>
                  <div className="grid gap-5 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] md:gap-7">
                    <ExerciseVisual
                      picture={picture(ex)}
                      video={`/media/guide-${program.id}-${i + 1}.mp4`}
                      label={ex.name}
                    />
                    <div className="px-1 md:px-0 md:pt-1">
                      <div className="flex items-start gap-3">
                        <Badge n={i + 1} big />
                        <h3 className="pt-0.5 font-heading text-2xl font-bold leading-tight text-neutral-50">{ex.name}</h3>
                      </div>
                      <div className="mt-3 flex items-baseline gap-2">
                        <span className="font-heading text-4xl font-bold leading-none text-accent">{d.count}</span>
                        <span className="font-medium text-neutral-50">{d.rest}</span>
                      </div>
                      {d.extra && (
                        <span className="mt-2.5 inline-block rounded-full border border-white/10 bg-white/[0.08] px-3 py-1 text-sm text-neutral-50">
                          {d.extra}
                        </span>
                      )}
                      <div className="mt-5 flex items-start gap-3">
                        <span
                          aria-hidden
                          className="mt-1.5 h-3 w-3 shrink-0 rounded-full bg-accent shadow-[0_0_12px_4px_rgba(250,204,21,0.5)]"
                        />
                        <div>
                          <p className="text-sm text-neutral-400">Where you feel it</p>
                          <p className="text-neutral-50">{ex.feel}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <ol className="mt-6 grid gap-4 px-1 sm:grid-cols-3 md:px-0">
                    {ex.how.map((step, s) => (
                      <li key={step} className="flex gap-3 sm:flex-col sm:gap-2.5">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-accent/70 text-xs font-bold text-accent">
                          {s + 1}
                        </span>
                        <p className="leading-relaxed text-neutral-300">{step}</p>
                      </li>
                    ))}
                  </ol>
                  <p className="mx-1 mt-5 border-t border-white/[0.08] pt-4 text-sm leading-relaxed text-neutral-400 md:mx-0">
                    <span className="font-semibold text-neutral-50">Why it is in here.</span> {ex.why}
                  </p>
                </li>
              );
            })}
          </ol>
        </section>

        <section className="mt-16">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">What comes next</h2>
          <div className="mt-6 rounded-3xl border border-accent/30 bg-gradient-to-br from-accent/[0.14] via-white/[0.06] to-white/[0.04] p-5 sm:p-8">
            <p className="max-w-3xl text-lg leading-relaxed text-neutral-200">{guide.next}</p>

            <div className="mt-8 grid gap-3 md:grid-cols-2">
              <div className="rounded-2xl bg-black/35 p-5">
                <p className="text-sm text-neutral-400">This guide</p>
                <p className="mt-1 font-heading text-lg font-semibold text-neutral-50">The first four, for two weeks</p>
                <ul className="mt-3 space-y-2 text-neutral-300">
                  <li className="flex gap-3">
                    <Dot tone="muted" />
                    The same four exercises every session
                  </li>
                  <li className="flex gap-3">
                    <Dot tone="muted" />
                    Two weeks, then no plan for what comes after
                  </li>
                </ul>
              </div>
              <div className="rounded-2xl bg-black/35 p-5 ring-1 ring-inset ring-accent/40">
                <p className="text-sm text-accent">{program.name}</p>
                <p className="mt-1 font-heading text-lg font-semibold text-neutral-50">
                  {program.weeks} weeks, {sessionCount(program)} sessions
                </p>
                <ul className="mt-3 space-y-2 text-neutral-300">
                  {content.inside.map((item) => (
                    <li key={item.title} className="flex gap-3">
                      <Dot />
                      {item.title}
                    </li>
                  ))}
                  <li className="flex gap-3">
                    <Dot />
                    Every session in the CMPD app, with your weights logged
                  </li>
                </ul>
              </div>
            </div>

            <div className="mt-8 flex items-baseline gap-2">
              <span className="font-heading text-4xl font-bold">${perSession(program)}</span>
              <span className="text-neutral-400">a session</span>
            </div>
            <p className="mt-1 text-neutral-400">
              ${program.price} once, for {sessionCount(program)} sessions. No subscription.
            </p>

            <div className="max-w-md">
              <BuyButton slug={program.id} />
              <Link
                href={`/program/${program.id}`}
                className="mt-4 block text-center text-sm text-neutral-400 transition-colors hover:text-neutral-50"
              >
                Read about {program.name} first
              </Link>
            </div>
          </div>
        </section>

        <p className="mt-10 max-w-3xl text-xs leading-relaxed text-neutral-500">{MEDICAL_DISCLAIMER}</p>
      </main>
    </div>
  );
}
