'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

// The only interactive part of a guide's sign-up page. Name and email, then
// straight into the guide. The guide is also emailed, so it is there later.

export default function GuideForm({ slug, topic }: { slug: string; topic: string }) {
  const router = useRouter();
  const [firstName, setFirstName] = useState('');
  const [email, setEmail] = useState('');
  const [trap, setTrap] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    // Where they came from, e.g. ?src=ig from the Instagram DM link. Read
    // here rather than with useSearchParams so the page stays static.
    const source = new URLSearchParams(window.location.search).get('src');
    try {
      const r = await fetch('/api/guide', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug, first_name: firstName, email, trap, source }),
      });
      const d = await r.json().catch(() => null);
      if (!r.ok || !d?.ok) throw new Error(d?.error ?? 'We could not send that. Try again in a moment.');
      router.push(`/guides/${slug}/read?sent=1`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'We could not send that. Try again in a moment.');
      setBusy(false);
    }
  }

  const field =
    'mt-1.5 block w-full rounded-2xl border border-neutral-700 bg-black/40 px-4 py-3.5 text-base text-neutral-50 placeholder:text-neutral-600 focus:border-accent focus:outline-none';

  return (
    <form onSubmit={submit} className="rounded-3xl border border-neutral-800 bg-neutral-900 p-5 sm:p-7">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-medium text-neutral-300">
          First name
          <input
            type="text"
            name="first_name"
            autoComplete="given-name"
            required
            maxLength={60}
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            className={field}
          />
        </label>
        <label className="block text-sm font-medium text-neutral-300">
          Email
          <input
            type="email"
            name="email"
            autoComplete="email"
            inputMode="email"
            required
            maxLength={254}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={field}
          />
        </label>
      </div>

      {/* Honeypot: off screen for people, filled in by bots. Named after nothing
          a browser knows how to autofill, or a real person's details could land
          in it and their sign-up would be thrown away. */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Leave this empty
          <input
            type="text"
            name="cmpd_trap"
            tabIndex={-1}
            autoComplete="off"
            value={trap}
            onChange={(e) => setTrap(e.target.value)}
          />
        </label>
      </div>

      <button
        type="submit"
        disabled={busy}
        className="mt-5 block w-full rounded-full bg-accent py-4 text-center text-lg font-bold text-neutral-950 transition-colors hover:bg-accent-light disabled:opacity-60"
      >
        {busy ? 'Sending' : 'Send me the guide'}
      </button>
      {error && <p className="mt-3 text-sm text-red-400">{error}</p>}

      <p className="mt-4 text-xs leading-relaxed text-neutral-500">
        You get the guide straight away and by email, a few emails over the next ten days about{' '}
        {topic}, then the odd training tip or offer from CMPD. Unsubscribe in one click, any time.{' '}
        <Link href="/privacy" className="underline hover:text-neutral-300">
          Privacy
        </Link>
      </p>
    </form>
  );
}
