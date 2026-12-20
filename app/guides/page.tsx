import Link from 'next/link';
import type { Metadata } from 'next';
import Nav from '../_components/Nav';
import { programs } from '../programs';
import { guideFor } from '../guides';

// All six free guides on one page, for the Instagram bio link. Each card goes
// to that guide's sign-up page.

export const metadata: Metadata = {
  title: 'CMPD | Free starter guides',
  description: 'Free starter guides for knees, shoulders, lower backs, hips, necks and coming back to training.',
};

export default function GuidesIndex() {
  const list = programs
    .map((p) => ({ program: p, guide: guideFor(p.id) }))
    .filter((x): x is { program: (typeof programs)[number]; guide: NonNullable<ReturnType<typeof guideFor>> } => !!x.guide);

  return (
    <div className="min-h-screen text-neutral-50">
      <Nav />

      <main className="mx-auto max-w-3xl px-5 pb-24 pt-28 sm:px-6 sm:pt-32">
        <h1 className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
          Free starter guides
        </h1>
        <p className="mt-4 text-lg text-neutral-300 sm:text-xl">
          Pick your area. Each guide is the opening exercises from one of our programs, free.
        </p>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {list.map(({ program, guide }) => (
            <Link
              key={program.id}
              href={`/guides/${program.id}`}
              className="rounded-3xl border border-neutral-800 bg-neutral-900 p-5 transition-colors hover:border-accent/50"
            >
              <span className="text-xs font-medium uppercase tracking-wider text-accent">{program.area}</span>
              <h2 className="mt-2 text-lg font-semibold text-neutral-50">{guide.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-neutral-400">{guide.headline}</p>
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
}
