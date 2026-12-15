import Link from "next/link";
import Image from "next/image";
import { programs, perSession } from "./programs";
import { NAV_LINKS, LOGIN_URL, APP_STORE_URL, CUSTOM_URL, MEDICAL_DISCLAIMER } from "./site";
import Nav from "./_components/Nav";
import PhoneFan from "./_components/PhoneFan";

// The home page, in the CMPD app's Aurora look (chosen Dec 2026, "centre
// stage"). Ships with the 1.1 app: the phones are 1.1 screens.
//
// Two paths, and the page exists to sort people into the right one.
//   Ongoing strength for an area is generalisable, so it is a product:
//   quiz, program, the app.
//   An actual injury is not, so it is not a product: intake form, Eddy reads
//   it, a call, a program written for that person.
//
// The quiz is the only way to a program, a price and a purchase, so the
// program cards here are deliberately not links.

const rates = Array.from(new Set(programs.map(perSession)));
const rateLine = `${rates.length === 1 ? "" : "From "}$${Math.min(...rates.map(Number)).toFixed(2)} a session`;

const moments = [
  {
    when: "Before the gym",
    title: "Today's session, ready to go",
    body: "Open the app and the session is already there. Nothing to plan.",
    src: "/media/app/today.png",
    shift: "-15%",
  },
  {
    when: "In the gym",
    title: "Log each set as you go",
    body: "Weight and reps in two taps, with last week's numbers right next to them.",
    src: "/media/app/logging.png",
    shift: "-32%",
  },
  {
    when: "Over the weeks",
    title: "Watch it add up",
    body: "Your best lifts and weekly volume, on record, so you can see it coming back.",
    src: "/media/app/progress.png",
    shift: "-45%",
  },
];

const steps = [
  {
    title: "Select your area",
    body: "Three questions: the area, how long it has been an issue, and whether you have been cleared to train.",
  },
  {
    title: "Get matched",
    body: "Your program, built to best practice for the point you are starting from.",
  },
  {
    title: "Train in the app",
    body: "Every session planned and every set logged as you go.",
  },
];

function Check() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-4 w-4 text-accent" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

export default function LandingPage() {
  return (
    <div className="min-h-screen text-neutral-50">
      <Nav />

      {/* Hero: the headline, the two paths, and the app itself */}
      <section className="pt-32 text-center sm:pt-40">
        <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
          <h1 className="mx-auto max-w-[9em] text-[2.75rem] font-bold leading-[1.03] tracking-[-0.03em] sm:text-7xl lg:text-[5.25rem]">
            Strength where you need it
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-neutral-400 sm:text-lg">
            One program per area, planned week by week and delivered through the CMPD app. Open it,
            start the session, log every set.
          </p>
          <div className="mt-9 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
            <Link
              href="/quiz"
              className="inline-flex h-14 items-center justify-center rounded-full bg-accent px-8 font-semibold text-neutral-950 transition-colors hover:bg-accent-light"
            >
              Find your program
            </Link>
            {/* Up here on purpose: someone carrying a real injury should not
                read the whole page to find out this is not what they need. */}
            <Link
              href={CUSTOM_URL}
              className="inline-flex h-14 items-center justify-center rounded-full bg-white/10 px-8 font-semibold text-neutral-50 ring-1 ring-inset ring-white/[0.08] transition-colors hover:bg-white/15"
            >
              Injured? Get a custom program
            </Link>
          </div>
          <div className="mt-5 flex flex-col items-center justify-center gap-2 text-sm text-neutral-400 sm:flex-row sm:gap-6">
            <span className="inline-flex items-center gap-2">
              <Check />
              Paid once, no subscription
            </span>
            <span className="inline-flex items-center gap-2">
              <Check />
              {rateLine}
            </span>
          </div>
        </div>
        <PhoneFan />
      </section>

      {/* What you get once you buy */}
      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
          <div className="mb-10 max-w-2xl sm:mx-auto sm:mb-12 sm:text-center">
            <h2 className="text-3xl font-bold tracking-[-0.03em] sm:text-5xl">Every session, start to finish</h2>
            <p className="mt-4 text-base text-neutral-400 sm:text-lg">
              This is what you get once you buy. Your program, in the app, ready when you are.
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {moments.map((m) => (
              <div key={m.when} className="overflow-hidden rounded-[28px] bg-neutral-900 ring-1 ring-inset ring-white/[0.05]">
                <div className="relative aspect-[1/0.83] overflow-hidden [mask-image:linear-gradient(#000_80%,transparent)]">
                  <Image
                    src={m.src}
                    alt=""
                    width={1000}
                    height={2172}
                    sizes="(max-width: 768px) 100vw, 400px"
                    className="w-full"
                    style={{ transform: `translateY(${m.shift})` }}
                  />
                </div>
                <div className="px-7 pb-8 pt-1.5">
                  <span className="text-sm font-medium text-accent">{m.when}</span>
                  <h3 className="mt-1.5 text-xl font-semibold tracking-[-0.02em]">{m.title}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-neutral-400">{m.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works: a real sequence, so it is numbered */}
      <section id="how" className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
          <h2 className="mb-8 text-3xl font-bold tracking-[-0.03em] sm:mb-10 sm:text-5xl">How it works</h2>
          <div className="grid gap-7 md:grid-cols-3 md:gap-0">
            {steps.map((s, i) => (
              <div key={s.title} className={`md:px-9 ${i === 0 ? "md:pl-0" : "md:border-l md:border-neutral-800"}`}>
                <div className="mb-4 grid h-8 w-8 place-items-center rounded-full bg-accent font-heading text-[15px] font-bold text-neutral-950">
                  {i + 1}
                </div>
                <h3 className="text-xl font-semibold tracking-[-0.02em]">{s.title}</h3>
                <p className="mt-1.5 text-[15px] leading-relaxed text-neutral-400">{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* What we cover. Informational only: the quiz is the single way in. */}
      <section id="programs" className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col gap-2 sm:mb-10 sm:flex-row sm:items-end sm:justify-between">
            <h2 className="text-3xl font-bold tracking-[-0.03em] sm:text-5xl">Six programs, one area each</h2>
            <p className="text-sm text-neutral-400">The quiz picks yours and shows the price.</p>
          </div>
          <div className="grid gap-3.5 md:grid-cols-2 lg:grid-cols-3">
            {programs.map((p) => (
              <div key={p.id} className="rounded-3xl bg-neutral-900 p-6 ring-1 ring-inset ring-white/[0.05] sm:p-7">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-accent">{p.area}</span>
                  <span className="rounded-full bg-white/10 px-3 py-1 text-[13px]">{p.weeks} weeks</span>
                </div>
                <h3 className="mt-4 text-xl font-semibold tracking-[-0.02em]">{p.name}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-neutral-400">{p.blurb}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* The two paths. The distinction the whole site turns on. */}
      <section className="pb-24 pt-8 sm:pb-32">
        <div className="mx-auto grid max-w-7xl gap-4 px-5 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:px-8">
          <div className="flex flex-col rounded-[30px] bg-accent p-8 text-neutral-950 sm:p-11">
            <h2 className="text-3xl font-bold tracking-[-0.03em] sm:text-[2.5rem]">Want an area strong?</h2>
            <p className="mt-3.5 flex-1 text-base leading-relaxed text-black/65 sm:text-lg">
              Staying strong is close enough to the same work for most people. Three questions and you
              have your program.
            </p>
            <Link
              href="/quiz"
              className="mt-8 inline-flex h-14 items-center justify-center self-stretch rounded-full bg-black px-8 font-semibold text-accent transition-opacity hover:opacity-90 sm:self-start"
            >
              Find your program
            </Link>
          </div>
          <div className="flex flex-col rounded-[30px] bg-neutral-900 p-8 ring-1 ring-inset ring-white/[0.05] sm:p-11">
            <h2 className="text-3xl font-bold tracking-[-0.03em] sm:text-[2.5rem]">Carrying an injury?</h2>
            <p className="mt-3.5 flex-1 text-base leading-relaxed text-neutral-400 sm:text-lg">
              That is a different question: what you can load now and what has to wait. Send the form,
              Eddy reads it, and it is written for you after a call.
            </p>
            <Link
              href={CUSTOM_URL}
              className="mt-8 inline-flex h-14 items-center justify-center self-stretch rounded-full bg-white/10 px-8 font-semibold transition-colors hover:bg-white/15 sm:self-start"
            >
              Get a custom program
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-neutral-800">
        <div className="mx-auto max-w-7xl px-5 py-12 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center gap-8 md:flex-row md:items-start md:justify-between">
            <Link href="/" className="flex items-center" aria-label="CMPD, home">
              <Image src="/logo.png" alt="CMPD" width={1132} height={392} sizes="130px" className="h-7 w-auto" />
            </Link>
            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-sm">
              {NAV_LINKS.map((l) => (
                <Link key={l.href} href={l.href} className="text-neutral-400 transition-colors hover:text-neutral-50">
                  {l.label}
                </Link>
              ))}
              <Link href="/privacy" className="text-neutral-400 transition-colors hover:text-neutral-50">
                Privacy
              </Link>
              <a href={APP_STORE_URL} className="text-neutral-400 transition-colors hover:text-neutral-50">
                iPhone app
              </a>
              <a href={LOGIN_URL} className="text-neutral-400 transition-colors hover:text-neutral-50">
                Sign in
              </a>
            </div>
          </div>
          <div className="mt-10 flex flex-col items-center gap-4 border-t border-neutral-800 pt-8 text-center md:flex-row md:justify-between md:text-left">
            <p className="max-w-xl text-xs leading-relaxed text-neutral-500">{MEDICAL_DISCLAIMER}</p>
            <p className="text-sm text-neutral-500">&copy; {new Date().getFullYear()} CMPD. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
