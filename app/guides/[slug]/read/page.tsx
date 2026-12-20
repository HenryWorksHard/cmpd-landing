import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Nav from '../../../_components/Nav';
import Media from '../../../_components/Media';
import BuyButton from '../../../program/[slug]/BuyButton';
import { programs, getProgram, perSession, sessionCount } from '../../../programs';
import { contentFor } from '../../../program-content';
import { guideFor, PAIN_RULE, STOP_RULE } from '../../../guides';
import { MEDICAL_DISCLAIMER } from '../../../site';

// The guide itself. The sign-up sends people here, and the first email links
// back to it so it is easy to find again.
//
// Not secret: it is the same page for everyone and the address is in every
// guide email. It is kept out of search so the sign-up page is the way in.
//
// The same page prints to the PDF (scripts/guide-pdfs.mjs): anything marked
// print:hidden stays on screen only, anything hidden print:block only prints.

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

export default async function GuidePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const program = getProgram(slug);
  const guide = guideFor(slug);
  const content = contentFor(slug);
  if (!program || !guide || !content) notFound();

  return (
    <div className="min-h-screen text-neutral-50">
      <div className="print:hidden">
        <Nav />
      </div>

      <main className="mx-auto max-w-3xl px-5 pb-24 pt-28 sm:px-6 sm:pt-32 print:pt-10 print:pb-10">
        <span className="text-xs font-medium uppercase tracking-wider text-accent sm:text-sm">
          Free guide from CMPD
        </span>
        <h1 className="mt-4 text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
          {guide.title}
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-neutral-300">{guide.intro}</p>

        <a
          href={`/guides/${program.id}.pdf`}
          download
          className="mt-6 inline-flex rounded-full bg-white/10 px-5 py-2.5 text-sm font-semibold text-neutral-50 transition-colors hover:bg-white/15 print:hidden"
        >
          Save the PDF
        </a>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 print:break-inside-avoid">
          <div className="rounded-3xl border border-neutral-800 bg-neutral-900 p-5">
            <h2 className="text-base font-semibold text-neutral-50">How often</h2>
            <p className="mt-2 text-sm leading-relaxed text-neutral-400">{guide.howOften}</p>
          </div>
          <div className="rounded-3xl border border-neutral-800 bg-neutral-900 p-5">
            <h2 className="text-base font-semibold text-neutral-50">The pain rule</h2>
            <p className="mt-2 text-sm leading-relaxed text-neutral-400">{PAIN_RULE}</p>
          </div>
        </div>

        <section className="mt-12 print:mt-8">
          <h2 className="text-xl font-bold sm:text-2xl">The exercises, in order</h2>
          <ol className="mt-5 space-y-4">
            {guide.exercises.map((ex, i) => (
              <li
                key={ex.name}
                className="rounded-3xl border border-neutral-800 bg-neutral-900 p-5 sm:p-6 print:break-inside-avoid"
              >
                <div className="flex items-baseline gap-3">
                  <span className="text-2xl font-bold gradient-text">{i + 1}</span>
                  <h3 className="text-lg font-semibold text-neutral-50">{ex.name}</h3>
                </div>
                <p className="mt-1 font-medium text-accent">{ex.dose}</p>

                {/* Eddy demonstrating it. Nothing renders until the file exists. */}
                <div className="mt-4 print:hidden">
                  <Media
                    src={`/media/guide-${program.id}-${i + 1}.mp4`}
                    kind="video"
                    ratio="aspect-[4/5]"
                    label={ex.name}
                  />
                </div>

                <ul className="mt-4 space-y-2">
                  {ex.how.map((step) => (
                    <li key={step} className="flex gap-3 text-sm leading-relaxed text-neutral-300">
                      <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                      {step}
                    </li>
                  ))}
                </ul>
                <p className="mt-4 text-sm leading-relaxed text-neutral-500">{ex.why}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-12 print:mt-8 print:break-inside-avoid">
          <h2 className="text-xl font-bold sm:text-2xl">Do not start this if</h2>
          <ul className="mt-4 space-y-2">
            {content.notFor.map((item) => (
              <li key={item} className="flex gap-3 leading-relaxed text-neutral-400">
                <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                {item}
              </li>
            ))}
          </ul>
          <p className="mt-4 leading-relaxed text-neutral-400">{STOP_RULE}</p>
        </section>

        <section className="mt-12 rounded-3xl border border-accent/50 bg-neutral-900 p-6 sm:p-8 print:mt-8 print:break-inside-avoid">
          <h2 className="text-xl font-bold sm:text-2xl">What comes next</h2>
          <p className="mt-3 leading-relaxed text-neutral-300">{guide.next}</p>

          <div className="mt-6 flex flex-wrap items-baseline gap-2">
            <span className="text-3xl font-bold">${perSession(program)}</span>
            <span className="text-neutral-400">a session</span>
          </div>
          <p className="mt-2 text-neutral-400">
            <span className="font-semibold text-neutral-50">{program.name}</span>: ${program.price} once,
            for {sessionCount(program)} sessions over {program.weeks} weeks. No subscription.
          </p>

          <div className="print:hidden">
            <BuyButton slug={program.id} />
            <Link
              href={`/program/${program.id}`}
              className="mt-4 block text-center text-sm text-neutral-400 transition-colors hover:text-neutral-50"
            >
              Read about the program first
            </Link>
          </div>
          <p className="mt-5 hidden text-neutral-300 print:block">
            cmpdcollective.com/program/{program.id}
          </p>
        </section>

        <p className="mt-10 text-xs leading-relaxed text-neutral-500 print:mt-5">{MEDICAL_DISCLAIMER}</p>
      </main>
    </div>
  );
}
