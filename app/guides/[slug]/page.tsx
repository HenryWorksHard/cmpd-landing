import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Nav from '../../_components/Nav';
import GuideForm from './GuideForm';
import { programs, getProgram } from '../../programs';
import { guideFor } from '../../guides';
import { MEDICAL_DISCLAIMER } from '../../site';
import { ExerciseTiles } from './parts';

// The sign-up page for a free guide, where the Instagram DM link lands.
//
// Phones, mostly, straight from Instagram: so the form sits right under the
// headline, and what is inside comes after it for anyone who wants to check
// before handing over an email.

export function generateStaticParams() {
  return programs.filter((p) => guideFor(p.id)).map((p) => ({ slug: p.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const g = guideFor(slug);
  if (!g) return {};
  return {
    title: `CMPD | ${g.title}, free`,
    description: g.headline,
    openGraph: { title: `${g.title}, free from CMPD`, description: g.headline },
  };
}

export default async function GuideSignupPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const program = getProgram(slug);
  const guide = guideFor(slug);
  if (!program || !guide) notFound();

  return (
    <div className="min-h-screen text-neutral-50">
      <Nav />

      <main className="mx-auto max-w-6xl px-5 pb-24 pt-28 sm:px-6 sm:pt-32">
        <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-14">
          <div>
            <p className="text-sm font-medium text-accent">Free guide, for {program.name}</p>
            <h1 className="mt-3 text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
              {guide.headline}
            </h1>
            <p className="mt-4 text-lg text-neutral-300 sm:text-xl">
              Four exercises to get you ready for {program.name}, our {program.weeks}-week program. The sets, the reps and
              where you should feel it. Free.
            </p>

            <div className="mt-8">
              <GuideForm slug={program.id} topic={guide.topic} />
            </div>
          </div>

          {/* The first two pages of the PDF they are about to get. */}
          <div aria-hidden className="relative mx-auto h-[300px] w-full max-w-[420px] sm:h-[420px] lg:h-[520px] lg:max-w-none">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`/guides/preview/${program.id}-2.webp`}
              alt=""
              width={640}
              height={905}
              decoding="async"
              className="absolute right-[2%] top-[6%] w-[52%] rotate-[6deg] rounded-xl shadow-2xl shadow-black/60 ring-1 ring-white/10"
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`/guides/preview/${program.id}-1.webp`}
              alt=""
              width={640}
              height={905}
              decoding="async"
              className="absolute left-[4%] top-0 w-[56%] -rotate-[4deg] rounded-xl shadow-2xl shadow-black/60 ring-1 ring-white/10"
            />
          </div>
        </div>

        <section className="mt-14 max-w-3xl">
          <h2 className="text-xl font-bold sm:text-2xl">What is in it</h2>
          <div className="mt-4">
            <ExerciseTiles exercises={guide.exercises} />
          </div>
          <ul className="mt-5 space-y-2">
            {[
              'How to do each one, and where you should feel it',
              'How often, and for how long',
              'The pain rule, so you know what is fine and what is not',
              'When to stop and get it looked at',
              'A tick sheet for your first four sessions',
            ].map((item) => (
              <li key={item} className="flex gap-3 leading-relaxed text-neutral-300">
                <span aria-hidden className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                {item}
              </li>
            ))}
          </ul>

          <p className="mt-10 text-sm text-neutral-500">
            Want the whole thing now?{' '}
            <Link href={`/program/${program.id}`} className="text-accent hover:underline">
              See {program.name}
            </Link>
            .
          </p>

          <p className="mt-10 text-xs leading-relaxed text-neutral-500">{MEDICAL_DISCLAIMER}</p>
        </section>
      </main>
    </div>
  );
}
