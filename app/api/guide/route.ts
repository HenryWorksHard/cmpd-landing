import { NextResponse } from "next/server";
import { programs } from "../../programs";
import { GUIDES } from "../../guides";

// Hands a free guide sign-up to the CMPD app, which stores it, emails the
// guide and runs the follow-up emails.
//
// Same shape as the intake route: this site holds no database key and no
// mail key, so it checks the form and posts it to the app with the shared
// secret. It only reports success when the app says the sign-up is stored,
// because the next screen tells the person the guide is in their inbox.

export const runtime = "nodejs";

const ENDPOINT =
  process.env.GUIDE_ENDPOINT || "https://app.cmpdcollective.com/api/guides/lead";

// Catches typing mistakes, "sam@gmail.com," included. The app checks again.
const EMAIL_SHAPE = /^[^\s@,;<>()]+@[^\s@,;<>()]+\.[a-z0-9-]*[a-z0-9]$/;

// Phones on the same mobile network can share one address, so after a popular
// post many real people arrive from it: high enough for them, still a wall for
// a script. In memory, so per server instance: a speed bump, not a lock.
// The app also refuses to email the same guide to the same address twice in
// a day, which is the protection that matters for someone else's inbox.
const WINDOW_MS = 60 * 60 * 1000;
const PER_WINDOW = 40;
const recent = new Map<string, number[]>();

function allowed(ip: string): boolean {
  const now = Date.now();
  const hits = (recent.get(ip) ?? []).filter((t) => t > now - WINDOW_MS);
  if (hits.length >= PER_WINDOW) return false;
  hits.push(now);
  recent.set(ip, hits);
  if (recent.size > 1000) {
    for (const [k, v] of recent) if (!v.some((t) => t > now - WINDOW_MS)) recent.delete(k);
  }
  return true;
}

type Body = {
  slug?: string;
  first_name?: string;
  email?: string;
  source?: string;
  /** Honeypot. Hidden from people, filled in by bots. */
  trap?: string;
};

export async function POST(req: Request) {
  let body: Body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (!allowed(ip)) {
    return NextResponse.json({ error: "Too many tries. Wait a bit and try again." }, { status: 429 });
  }

  // A bot filled the hidden field. Tell it yes and store nothing, so it has
  // no reason to try a different way in.
  if (body.trap) return NextResponse.json({ ok: true });

  const program = programs.find((p) => p.id === body.slug);
  if (!program || !GUIDES[program.id]) {
    return NextResponse.json({ error: "Unknown guide" }, { status: 422 });
  }

  const firstName = (body.first_name ?? "").trim().slice(0, 60);
  const email = (body.email ?? "").trim().toLowerCase().slice(0, 254);
  if (!firstName) {
    return NextResponse.json({ error: "Add your first name." }, { status: 422 });
  }
  if (/:\/\/|www\.|@/i.test(firstName)) {
    return NextResponse.json({ error: "Just your first name, please." }, { status: 422 });
  }
  if (!EMAIL_SHAPE.test(email)) {
    return NextResponse.json({ error: "That email does not look right." }, { status: 422 });
  }

  const secret = process.env.INTAKE_SECRET;
  if (!secret) {
    console.error("[guide] INTAKE_SECRET is not set; refusing the sign-up");
    return NextResponse.json(
      { error: "The guide is not available right now. Try again soon." },
      { status: 503 },
    );
  }

  try {
    const r = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-intake-secret": secret },
      body: JSON.stringify({
        guide: program.id,
        first_name: firstName,
        email,
        source: (body.source ?? "").trim().slice(0, 40) || null,
      }),
      // Manual, so an auth redirect is a failure rather than a 200 by the
      // time fetch returns it. Same reason as the intake route.
      redirect: "manual",
      signal: AbortSignal.timeout(15000),
    });
    const data = (await r.json().catch(() => null)) as { ok?: boolean } | null;
    if (!r.ok || !data?.ok) {
      console.error("[guide] app did not store the sign-up", r.status, JSON.stringify(data));
      return NextResponse.json(
        { error: "We could not send that. Try again in a moment." },
        { status: 502 },
      );
    }
  } catch (e) {
    console.error("[guide] could not reach the app:", e);
    return NextResponse.json(
      { error: "We could not send that. Try again in a moment." },
      { status: 502 },
    );
  }

  return NextResponse.json({ ok: true });
}
