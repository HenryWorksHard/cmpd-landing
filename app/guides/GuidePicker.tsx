'use client';

import { useEffect, useRef, useState } from 'react';
import GuideForm from './[slug]/GuideForm';
import { GuideContents, GuideTeaser, ProgramLine, type Teaser } from './[slug]/parts';

// Pick your area, then your name and email, on one page.
//
// For posts that are not about one muscle group: people comment PROGRAM, the
// DM opens this page, and from the form onwards it is exactly the same as a
// guide's own page. It is also the Instagram bio link.
//
// The choice lives in the address (?area=knee), so the phone's back button
// goes back to the areas instead of leaving the site, and ?src= stays put for
// the form to read.

export type PickerOption = {
  slug: string;
  /** The button, in the words someone would use themselves. */
  label: string;
  detail: string;
  title: string;
  topic: string;
  program: string;
  weeks: number;
  /** The program's price per session, e.g. "5.00". */
  session: string;
  teaser: Teaser;
};

const areaInAddress = () => new URLSearchParams(window.location.search).get('area');

export default function GuidePicker({ options }: { options: PickerOption[] }) {
  const [slug, setSlug] = useState<string | null>(null);
  const top = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const chosen = options.find((o) => o.slug === slug) ?? null;

  useEffect(() => {
    const read = () => setSlug(areaInAddress());
    read();
    window.addEventListener('popstate', read);
    return () => window.removeEventListener('popstate', read);
  }, []);

  function show(next: string | null) {
    const q = new URLSearchParams(window.location.search);
    if (next) q.set('area', next);
    else q.delete('area');
    const query = q.toString();
    window.history.pushState(null, '', `${window.location.pathname}${query ? `?${query}` : ''}`);
    setSlug(next);
    // The two steps are different heights: start each one at its top, and
    // move the screen reader along with it.
    requestAnimationFrame(() => {
      top.current?.scrollIntoView({ block: 'start', behavior: 'instant' });
      heading.current?.focus({ preventScroll: true });
    });
  }

  return (
    <div ref={top} className="scroll-mt-28">
      {!chosen ? (
        <div key="areas" className="step-in">
          <h1 ref={heading} tabIndex={-1} className="text-3xl font-bold leading-tight tracking-tight outline-none sm:text-4xl lg:text-5xl">
            Where do you need the most help?
          </h1>
          <p className="mt-3 text-lg text-neutral-300">
            Pick one and we will send you the free guide for it. More than one? Start with the one that bothers you most.
          </p>

          <ul className="mt-7 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
            {options.map((o) => (
              <li key={o.slug}>
                <button
                  type="button"
                  onClick={() => show(o.slug)}
                  className="group flex h-full w-full flex-col overflow-hidden rounded-3xl border border-neutral-800 bg-neutral-900 text-left transition active:scale-[0.98] hover:border-accent/50 focus-visible:border-accent focus-visible:outline-none"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`/guides/exercises/${o.teaser.image}.webp`}
                    alt=""
                    width={1200}
                    height={900}
                    decoding="async"
                    className="aspect-[4/3] w-full object-cover"
                  />
                  <span className="block p-3.5 sm:p-5">
                    <span className="block font-heading text-[17px] font-semibold leading-snug text-neutral-50 sm:text-lg">{o.label}</span>
                    <span className="mt-1 block text-[13px] leading-snug text-neutral-400 sm:text-sm">{o.detail}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div key={chosen.slug} className="step-in grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-14">
          <div>
            <button
              type="button"
              onClick={() => show(null)}
              className="inline-flex items-center gap-2 rounded-full border border-neutral-800 bg-neutral-900 px-4 py-2 text-sm font-medium text-neutral-300 transition-colors hover:text-neutral-50"
            >
              <svg aria-hidden viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="m15 18-6-6 6-6" />
              </svg>
              Change area
            </button>
            <h1 ref={heading} tabIndex={-1} className="mt-5 text-3xl font-bold leading-tight tracking-tight outline-none sm:text-4xl lg:text-5xl">
              {chosen.title}, free
            </h1>
            <p className="mt-3 text-lg text-neutral-300">
              Four exercises to get you ready for {chosen.program}, our {chosen.weeks}-week program. Where should we send it?
            </p>
            <div className="mt-6">
              <GuideForm key={chosen.slug} slug={chosen.slug} topic={chosen.topic} />
            </div>
          </div>
          <section>
            <h2 className="text-xl font-bold sm:text-2xl">What you get</h2>
            <div className="mt-4">
              <GuideTeaser teaser={chosen.teaser} />
            </div>
            <div className="mt-5">
              <GuideContents />
            </div>
            <div className="mt-6">
              <ProgramLine slug={chosen.slug} program={chosen.program} weeks={chosen.weeks} session={chosen.session} />
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
