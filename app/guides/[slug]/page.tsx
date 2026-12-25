import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Nav from '../../_components/Nav';
import GuideForm from './GuideForm';
import { programs, getProgram, perSession } from '../../programs';
import { guideFor, shownExercise } from '../../guides';
import { MEDICAL_DISCLAIMER } from '../../site';
import { GuideContents, GuideTeaser, ProgramLine } from './parts';

// The sign-up page for a free guide, where the Instagram DM link lands.
//
// Phones, mostly, straight from Instagram: so the form sits right under the
// headline. What is under it shows the guide is real without giving it away:
// one exercise by name, the other three locked, no sets or reps. Those come
// after the name and email (Louis, 25 Dec 2026).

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
  const shown = shownExercise(guide);

  return (
    <div className="min-h-screen text-neutral-50">
      <Nav />

      <main className="mx-auto max-w-6xl px-5 pb-24 pt-28 sm:px-6 sm:pt-32">
        <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-14">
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

          <section>
            <h2 className="text-xl font-bold sm:text-2xl">What you get</h2>
            <div className="mt-4">
              <GuideTeaser teaser={{ slug: program.id, name: shown.name, image: shown.image }} />
            </div>
            <div className="mt-5">
              <GuideContents />
            </div>
            <div className="mt-6">
              <ProgramLine slug={program.id} program={program.name} weeks={program.weeks} session={perSession(program)} />
            </div>
          </section>
        </div>

        <p className="mt-12 max-w-3xl text-xs leading-relaxed text-neutral-500">{MEDICAL_DISCLAIMER}</p>
      </main>
    </div>
  );
}
