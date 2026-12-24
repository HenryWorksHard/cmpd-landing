'use client';

import { useEffect, useState } from 'react';

// Shown once, straight after the sign-up form: the guide is on screen and in
// their inbox. Read from ?sent=1 after load so the page itself stays static,
// and gone on a later visit from the email.

export default function SentNote() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    setShow(new URLSearchParams(window.location.search).get('sent') === '1');
  }, []);
  if (!show) return null;
  return (
    <div role="status" className="mb-8 flex items-start gap-3 rounded-2xl border border-accent/40 bg-accent/10 px-4 py-3.5">
      <svg viewBox="0 0 20 20" aria-hidden className="mt-0.5 h-5 w-5 shrink-0 text-accent">
        <circle cx="10" cy="10" r="9" fill="currentColor" />
        <path d="M6 10.4l2.6 2.6L14.2 7.4" fill="none" stroke="#000" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <p className="text-sm leading-relaxed text-neutral-200">
        <span className="font-semibold text-neutral-50">Sent.</span> Your guide is below, and a copy is on its way to
        your inbox from Eddy at CMPD, so you can find it again.
      </p>
    </div>
  );
}
