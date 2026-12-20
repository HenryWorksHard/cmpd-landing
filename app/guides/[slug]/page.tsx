import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Nav from '../../_components/Nav';
import GuideForm from './GuideForm';
import { programs, getProgram } from '../../programs';
import { guideFor } from '../../guides';
import { MEDICAL_DISCLAIMER } from '../../site';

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

      <main className="mx-auto max-w-3xl px-5 pb-24 pt-28 sm:px-6 sm:pt-32">
        <span className="text-xs font-medium uppercase tracking-wider text-accent sm:text-sm">
          Free guide
        </span>
        <h1 className="mt-4 text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
          {guide.headline}
        </h1>
        <p className="mt-4 text-lg text-neutral-300 sm:text-xl">
          The opening exercises from {program.name}, our {program.weeks}-week program. The sets,
          the reps and what you should feel. Free.
        </p>

        <div className="mt-8">
          <GuideForm slug={program.id} topic={guide.topic} />
        </div>

        <section className="mt-12">
          <h2 className="text-xl font-bold sm:text-2xl">What is in it</h2>
          <ul className="mt-4 space-y-2">
            {guide.exercises.map((ex) => (
              <li key={ex.name} className="flex gap-3 leading-relaxed text-neutral-300">
                <span aria-hidden className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                <span>
                  {ex.name}
                  <span className="text-neutral-500">, {ex.dose}</span>
                </span>
              </li>
            ))}
            {[
              'How to do each one, and what you should feel',
              'How often, and for how long',
              'The pain rule, so you know what is fine and what is not',
              'When to stop and get it looked at',
            ].map((item) => (
              <li key={item} className="flex gap-3 leading-relaxed text-neutral-400">
                <span aria-hidden className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-neutral-600" />
                {item}
              </li>
            ))}
          </ul>
        </section>

        <p className="mt-10 text-sm text-neutral-500">
          Want the whole thing now?{' '}
          <Link href={`/program/${program.id}`} className="text-accent hover:underline">
            See {program.name}
          </Link>
          .
        </p>

        <p className="mt-10 text-xs leading-relaxed text-neutral-500">{MEDICAL_DISCLAIMER}</p>
      </main>
    </div>
  );
}
