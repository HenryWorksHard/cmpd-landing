// Prints the starter guides as designed PDFs, straight from app/guides.ts, so
// the site and the PDFs always say the same thing.
//
//   node scripts/guide-booklet.mts review   one booklet of all six, with the
//                                           review page and exercise codes (K1,
//                                           S2 ...) for Eddy's notes
//   node scripts/guide-booklet.mts site     one PDF per guide into
//                                           public/guides/<id>.pdf, the blurred
//                                           pictures for the sign-up page in
//                                           public/guides/locked/, and the
//                                           email pictures in
//                                           public/guides/email/
//   node scripts/guide-booklet.mts pictures just the blurred and email
//                                           pictures, no PDFs (quick)
//
// APP=/path/to/eddytrains-app also writes the exercises the guide email lists
// (src/app/lib/guide-exercises.json there), so the email cannot fall behind.
//
// Needs Playwright and Chrome: PLAYWRIGHT=/path/to/playwright (any install).
// OUT=<file> sets where the review booklet goes.

import { createRequire } from 'node:module';
import { existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DAYS_NOTE, GUIDES, PAIN_RULE, STOP_RULE, type Guide, type GuideExercise } from '../app/guides.ts';
import { programs, perSession, sessionCount, type Program } from '../app/programs.ts';
import { contentFor } from '../app/program-content.ts';
import { MEDICAL_DISCLAIMER } from '../app/site.ts';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const mode = process.argv[2] === 'site' || process.argv[2] === 'pictures' ? process.argv[2] : 'review';
const review = mode === 'review';

/** Letter for each guide's exercise codes in the review copy. */
const CODE: Record<string, string> = { knee: 'K', shoulder: 'S', 'lower-back': 'B', hip: 'H', neck: 'N', return: 'R' };
const ORDER = ['knee', 'shoulder', 'lower-back', 'hip', 'neck', 'return'];

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const file = (p: string) => 'file://' + join(ROOT, p);
// Chrome stores a WebP or PNG in a PDF as raw pixels, about 200 KB a picture,
// but passes a JPEG straight through. So the PDFs print from JPEG copies made
// here (sharp ships with Next), which keeps each guide well under 1 MB.
const CACHE = join(ROOT, 'scripts/booklet/.cache');
const img = (id: string) => 'file://' + join(CACHE, `${id}.jpg`);
const logo = () => 'file://' + join(CACHE, 'logo.png');

async function prepareImages() {
  const require = createRequire(import.meta.url);
  const sharp = require('sharp');
  mkdirSync(CACHE, { recursive: true });
  // Remade whenever the source picture is newer than its copy.
  const fresh = (src: string, out: string) => existsSync(out) && statSync(out).mtimeMs >= statSync(src).mtimeMs;
  const dir = join(ROOT, 'public/guides/exercises');
  for (const f of readdirSync(dir).filter((x) => x.endsWith('.webp'))) {
    const out = join(CACHE, f.replace(/\.webp$/, '.jpg'));
    if (!fresh(join(dir, f), out)) await sharp(join(dir, f)).jpeg({ quality: 82, mozjpeg: true }).toFile(out);
  }
  const lg = join(CACHE, 'logo.png');
  if (!fresh(join(ROOT, 'public/logo.png'), lg)) await sharp(join(ROOT, 'public/logo.png')).resize({ width: 360 }).png().toFile(lg);
}
const money = (n: number) => `$${n.toFixed(2)}`;

/** "4 holds of 30 seconds, at about 70% effort" -> 4 / holds of 30 seconds / at about 70% effort */
function splitDose(dose: string) {
  const m = dose.match(/^(\d+) (.+?)(?:, (.+))?$/);
  return m ? { count: m[1], rest: m[2], extra: m[3] ?? '' } : { count: '', rest: dose, extra: '' };
}

const label = (guideId: string, n: number) => (review ? `${CODE[guideId]}${n}` : String(n));

function footer(guide: Guide, page: number) {
  return `<footer><img class="flogo" src="${logo()}" alt=""><span>${esc(guide.title)}</span><span class="pn">${page}</span></footer>`;
}

function opener(id: string, guide: Guide, program: Program, page: number) {
  const notFor = (contentFor(id)?.notFor ?? []).map((x) => `<li>${esc(x)}</li>`).join('');
  const rows = guide.exercises
    .map(
      (e, i) => `
      <div class="row">
        <img src="${img(e.image)}" alt="">
        <span class="badge">${label(id, i + 1)}</span>
        <div><b>${esc(e.name)}</b><span>${esc(e.dose)}</span></div>
      </div>`,
    )
    .join('');
  const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  const week = (n: number) =>
    `<div class="week"><span class="wk">Week ${n}</span>${days
      .map((d, i) => `<span class="day${i === 0 || i === 3 ? ' on' : ''}">${d}</span>`)
      .join('')}</div>`;
  const scale = Array.from({ length: 11 }, (_, n) => `<span class="s${n <= 4 ? ' ok' : ''}">${n}</span>`).join('');
  return `
  <section class="page">
    <div class="aurora"></div>
    <p class="from">The free starter for ${esc(program.name)}</p>
    <h1>${esc(guide.title)}</h1>
    <p class="intro">${esc(guide.intro)}</p>
    <h2>The four exercises</h2>
    <div class="rows">${rows}</div>
    <div class="card before">
      <h3>Do not start this if</h3>
      <ul class="nf">${notFor}</ul>
      <p class="stop">${esc(STOP_RULE)}</p>
    </div>
    <div class="pair">
      <div class="card">
        <h3>How often</h3>
        <div class="cal">${week(1)}${week(2)}</div>
        <p>${esc(guide.howOften)}</p>
        <p class="note">${esc(DAYS_NOTE)}</p>
      </div>
      <div class="card">
        <h3>How much it should hurt</h3>
        <div class="scale">${scale}</div>
        <div class="scalekey"><span>Fine to keep going</span><span>Ease off</span></div>
        <p>${esc(PAIN_RULE)}</p>
      </div>
    </div>
    ${footer(guide, page)}
  </section>`;
}

function exerciseCard(id: string, e: GuideExercise, n: number) {
  const d = splitDose(e.dose);
  const steps = e.how.map((h, i) => `<li><span class="num">${i + 1}</span><p>${esc(h)}</p></li>`).join('');
  return `
    <article class="ex">
      <div class="top">
        <div class="pic"><img src="${img(e.image)}" alt=""></div>
        <div class="info">
          <span class="badge big">${label(id, n)}</span>
          <h2>${esc(e.name)}</h2>
          <div class="dose"><span class="count">${esc(d.count)}</span><span class="rest">${esc(d.rest)}</span></div>
          ${d.extra ? `<span class="chip">${esc(d.extra)}</span>` : ''}
          <div class="feel"><span class="dot"></span><div><b>Where you feel it</b><p>${esc(e.feel)}</p></div></div>
        </div>
      </div>
      <ol class="steps">${steps}</ol>
      <p class="why"><b>Why it is in here.</b> ${esc(e.why)}</p>
    </article>`;
}

function exercisePage(id: string, guide: Guide, from: number, page: number) {
  const cards = guide.exercises
    .slice(from, from + 2)
    .map((e, i) => exerciseCard(id, e, from + i + 1))
    .join('');
  return `<section class="page"><div class="aurora soft"></div><div class="exs">${cards}</div>${footer(guide, page)}</section>`;
}

function closing(id: string, guide: Guide, program: Program, page: number) {
  const head = [1, 2, 3, 4].map((n) => `<th>Session ${n}<span>Date</span></th>`).join('');
  const body = guide.exercises
    .map(
      (e, i) => `<tr><td><div class="tname"><span class="badge">${label(id, i + 1)}</span><div><b>${esc(e.name)}</b><span>${esc(e.dose)}</span></div></div></td>${'<td><i></i></td>'.repeat(4)}</tr>`,
    )
    .join('');
  return `
  <section class="page">
    <div class="aurora"></div>
    <h1 class="sm">Your two weeks</h1>
    <p class="sub">Four sessions. Tick each exercise off as you do it, and write the date at the top.</p>
    <div class="card track"><table><thead><tr><th></th>${head}</tr></thead><tbody>${body}</tbody></table></div>
    <h1 class="sm next">What comes next</h1>
    <div class="card glow">
      <p class="pitch">${esc(guide.next)}</p>
      <div class="facts">
        <div><b>${program.weeks}</b><span>weeks</span></div>
        <div><b>${sessionCount(program)}</b><span>sessions, 4 a week</span></div>
        <div><b>${money(program.price)}</b><span>once, ${money(Number(perSession(program)))} a session</span></div>
      </div>
      <p class="cta">${esc(program.name)} <a href="https://cmpdcollective.com/program/${esc(id)}?utm_source=guide&amp;utm_medium=pdf&amp;utm_campaign=guide-${esc(id)}">cmpdcollective.com/program/${esc(id)}</a></p>
    </div>
    <p class="disc">${esc(MEDICAL_DISCLAIMER)}</p>
    ${footer(guide, page)}
  </section>`;
}

function guidePages(id: string, startPage: number) {
  const guide = GUIDES[id];
  const program = programs.find((p) => p.id === id)!;
  return [
    opener(id, guide, program, startPage),
    exercisePage(id, guide, 0, startPage + 1),
    exercisePage(id, guide, 2, startPage + 2),
    closing(id, guide, program, startPage + 3),
  ].join('');
}

function cover(firstPage: Record<string, number>) {
  const tiles = ORDER.map((id) => {
    const g = GUIDES[id];
    const p = programs.find((x) => x.id === id)!;
    return `
      <div class="tile">
        <img src="${img(g.exercises[0].image)}" alt="">
        <div><b>${esc(g.title)}</b><span>For ${esc(p.name)}</span>
        <span class="kw">Comment ${esc(g.keyword)}</span>${review ? `<span class="pg">Page ${firstPage[id]}</span>` : ''}</div>
      </div>`;
  }).join('');
  return `
  <section class="page cover">
    <div class="aurora"></div>
    <img class="logo" src="${logo()}" alt="CMPD">
    <h1 class="huge">Starter guides</h1>
    <p class="intro">Six free guides, one for each CMPD program. Each is four exercises to start with, with the dose, how to do them and where you should feel it.</p>
    <div class="tiles">${tiles}</div>
    ${review ? `<p class="draft">Draft for Eddy's review, ${new Date().toLocaleDateString('en-AU', { day: 'numeric', month: 'long', year: 'numeric' })}</p>` : ''}
  </section>`;
}

function reviewPage() {
  return `
  <section class="page">
    <div class="aurora"></div>
    <h1 class="sm">How to send changes</h1>
    <p class="intro">Every exercise has a code: K for knee, S shoulder, B lower back, H hip, N neck, R comeback. Send changes as a list, one line each, and we will make them.</p>
    <div class="card mono">
      <p>K2: 3 sets of 8, not 10</p>
      <p>S4: swap for a different exercise, and say which</p>
      <p>Hip, before you start: add "a recent hip replacement"</p>
      <p>B3 diagram: hips too low</p>
    </div>
    <h2>What to check</h2>
    <ol class="check">
      <li><b>The exercises and their order.</b> Are these the right four to start someone on?</li>
      <li><b>The doses.</b> Sets, reps, tempo and effort.</li>
      <li><b>The steps and the why.</b> Three steps each, in the order you do them.</li>
      <li><b>Where you feel it.</b> New lines we wrote to match the diagram. Check every one.</li>
      <li><b>The diagrams.</b> Is the position in the diagram right? The yellow is the muscle where it should be felt.</li>
      <li><b>Who it is not for, and the pain rule.</b> Same wording as the programs.</li>
      <li><b>What comes next.</b> The pitch for the program at the end of each guide.</li>
    </ol>
    <h2>Questions from us</h2>
    <ul class="qs">
      <li>The diagrams are 3D figures we made. We can swap in photos or clips of you for any of them, any time.</li>
      <li>These are the same guides that are on the website and in the guide email. Any change you send goes into all of them.</li>
    </ul>
  </section>`;
}

const CSS = `
@font-face { font-family: Sora; src: url(${file('scripts/booklet/sora.woff2')}) format('woff2'); font-weight: 100 900; }
@font-face { font-family: Inter; src: url(${file('scripts/booklet/inter.woff2')}) format('woff2'); font-weight: 100 900; }
@page { size: A4; margin: 0; }
* { box-sizing: border-box; }
html, body { margin: 0; background: #000; }
body { font-family: Inter, system-ui, sans-serif; color: #d4d4d8; font-size: 10pt; line-height: 1.5; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
b { color: #fafafa; font-weight: 600; }
h1, h2, h3 { font-family: Sora, system-ui, sans-serif; color: #fafafa; margin: 0; letter-spacing: -0.01em; }
.page { position: relative; width: 210mm; height: 297mm; padding: 16mm 16mm 20mm; overflow: hidden; break-after: page; background: #000; }
.aurora { position: absolute; inset: 0; z-index: 0; pointer-events: none;
  background:
    radial-gradient(70% 38% at 0% 0%, rgba(250,204,21,.24), rgba(250,204,21,.08) 45%, transparent 80%),
    radial-gradient(60% 34% at 106% 58%, rgba(255,112,40,.17), rgba(255,112,40,.05) 50%, transparent 82%),
    radial-gradient(70% 26% at 0% 104%, rgba(250,204,21,.10), transparent 80%); }
.aurora.soft { opacity: .6; }
.page > *:not(.aurora) { position: relative; z-index: 1; }
footer { position: absolute !important; left: 16mm; right: 16mm; bottom: 9mm; display: flex; align-items: center; gap: 4mm; font-size: 8pt; color: #71717a; }
footer .flogo { height: 3.2mm; opacity: .8; }
footer .pn { margin-left: auto; }
.card { background: rgba(255,255,255,.075); border: 1px solid rgba(255,255,255,.09); border-radius: 5mm; padding: 6mm; }
.badge { display: inline-flex; align-items: center; justify-content: center; min-width: 7mm; height: 7mm; padding: 0 1.8mm; border-radius: 2mm; background: #FACC15; color: #000; font-family: Sora; font-weight: 700; font-size: 9pt; }
.badge.big { height: 8.5mm; min-width: 9mm; font-size: 11pt; border-radius: 2.4mm; }

/* cover */
.cover .logo { width: 38mm; display: block; margin-bottom: 26mm; }
.huge { font-size: 46pt; line-height: 1.02; letter-spacing: -0.03em; }
.intro { font-size: 11.5pt; line-height: 1.55; color: #d4d4d8; max-width: 160mm; margin: 4mm 0 0; }
.tiles { display: grid; grid-template-columns: 1fr 1fr; gap: 4mm; margin-top: 12mm; }
.tile { display: flex; gap: 4mm; align-items: center; background: rgba(255,255,255,.075); border: 1px solid rgba(255,255,255,.09); border-radius: 4mm; padding: 3mm; }
.tile img { width: 30mm; height: 22.5mm; object-fit: cover; border-radius: 2.5mm; }
.tile b { display: block; font-family: Sora; font-size: 11pt; }
.tile span { display: block; font-size: 8.5pt; color: #a1a1aa; }
.tile .kw { color: #FACC15; margin-top: 1mm; }
.tile .pg { color: #71717a; }
.draft { position: absolute !important; left: 16mm; bottom: 12mm; font-size: 9pt; color: #FACC15; margin: 0; }

/* review page */
h1.sm { font-size: 24pt; margin-bottom: 4mm; }
h1.sm.next { margin-top: 10mm; }
.page > h2 { font-size: 13pt; margin: 7mm 0 3mm; }
.mono { margin-top: 6mm; padding: 5mm 6mm; }
.mono p { margin: 0; font-size: 10.5pt; color: #fafafa; line-height: 1.8; }
.check { margin: 0; padding-left: 5mm; }
.check li { margin-bottom: 2.2mm; padding-left: 1mm; }
.check li::marker { color: #FACC15; font-weight: 700; }
.qs { margin: 0; padding-left: 5mm; }
.qs li { margin-bottom: 2.2mm; }
.qs li::marker { color: #FACC15; }

/* guide opener */
.from { margin: 0 0 3mm; color: #FACC15; font-size: 10pt; font-weight: 500; }
.page > h1:not(.sm):not(.huge) { font-size: 32pt; line-height: 1.05; letter-spacing: -0.025em; }
.rows { display: grid; grid-template-columns: 1fr 1fr; gap: 3mm; }
.row { display: flex; align-items: center; gap: 4mm; background: rgba(255,255,255,.075); border: 1px solid rgba(255,255,255,.09); border-radius: 3.5mm; padding: 2.5mm; }
.row img { width: 26mm; height: 19.5mm; object-fit: cover; border-radius: 2mm; }
.row b { display: block; font-family: Sora; font-size: 10pt; line-height: 1.25; }
.row span:not(.badge) { display: block; color: #a1a1aa; font-size: 8.5pt; margin-top: .6mm; }
.row { align-items: center; }
.row .badge { flex: none; }
.pair { display: grid; grid-template-columns: 1fr 1fr; gap: 4mm; margin-top: 5mm; }
.pair .card { padding: 5mm; }
.pair h3 { font-size: 11.5pt; margin-bottom: 3.5mm; }
.pair p { margin: 3mm 0 0; font-size: 8.8pt; line-height: 1.5; }
.pair .note { color: #71717a; font-size: 8pt; }
.cal { display: grid; gap: 1.5mm; }
.week { display: grid; grid-template-columns: 13mm repeat(7, 1fr); gap: 1.2mm; align-items: center; }
.wk { font-size: 7.5pt; color: #a1a1aa; }
.day { height: 6.5mm; border-radius: 1.6mm; background: rgba(255,255,255,.06); display: flex; align-items: center; justify-content: center; font-size: 7.5pt; color: #71717a; }
.day.on { background: #FACC15; color: #000; font-weight: 700; }
.scale { display: grid; grid-template-columns: repeat(11, 1fr); gap: 1mm; }
.s { height: 7mm; border-radius: 1.5mm; display: flex; align-items: center; justify-content: center; font-size: 8pt; font-weight: 600; background: rgba(255,112,40,.16); color: #fb923c; }
.s.ok { background: rgba(250,204,21,.9); color: #000; }
.scalekey { display: flex; justify-content: space-between; font-size: 7.5pt; color: #a1a1aa; margin-top: 1.5mm; }

/* exercise pages */
.exs { display: grid; grid-template-rows: 1fr 1fr; gap: 6mm; height: 100%; }
.ex { background: rgba(255,255,255,.075); border: 1px solid rgba(255,255,255,.09); border-radius: 5mm; padding: 5mm; display: flex; flex-direction: column; }
.top { display: grid; grid-template-columns: 92mm 1fr; gap: 5mm; }
.pic img { width: 92mm; height: 69mm; object-fit: cover; border-radius: 3mm; display: block; }
.info h2 { font-size: 15pt; line-height: 1.15; margin: 3mm 0 3mm; }
.dose { display: flex; align-items: baseline; gap: 2mm; }
.count { font-family: Sora; font-weight: 700; font-size: 26pt; line-height: 1; color: #FACC15; }
.rest { font-size: 10.5pt; color: #fafafa; font-weight: 500; }
.chip { display: inline-block; margin-top: 2mm; font-size: 8.5pt; color: #fafafa; background: rgba(255,255,255,.08); border: 1px solid rgba(255,255,255,.1); border-radius: 10mm; padding: .6mm 3mm; }
.feel { display: flex; gap: 2.5mm; margin-top: 4.5mm; align-items: flex-start; }
.feel .dot { flex: none; width: 3.2mm; height: 3.2mm; margin-top: 1mm; border-radius: 50%; background: #FACC15; box-shadow: 0 0 3mm 1mm rgba(250,204,21,.55); }
.feel b { display: block; font-size: 8.5pt; color: #a1a1aa; font-weight: 500; }
.feel p { margin: 0; font-size: 10pt; color: #fafafa; }
.steps { list-style: none; margin: 5mm 0 0; padding: 0; display: grid; grid-template-columns: repeat(3, 1fr); gap: 4mm; }
.steps li { display: flex; flex-direction: column; gap: 2mm; }
.num { width: 6mm; height: 6mm; border-radius: 50%; border: 1px solid rgba(250,204,21,.7); color: #FACC15; font-size: 8pt; font-weight: 700; display: flex; align-items: center; justify-content: center; }
.steps p { margin: 0; font-size: 9.8pt; line-height: 1.45; }
.why { margin: auto 0 0; padding-top: 3mm; border-top: 1px solid rgba(255,255,255,.08); font-size: 9pt; color: #a1a1aa; }
.why b { color: #fafafa; }


/* opener: before you start */
.before { margin-top: 5mm; padding: 5mm; }
.before h3 { font-size: 11.5pt; margin-bottom: 2.5mm; }
.before .nf li { font-size: 9.2pt; margin-bottom: 1.2mm; }
.before .stop { margin-top: 3mm; padding: 2.8mm 3.5mm; font-size: 9.2pt; }
/* tracker */
.sub { margin: 0 0 5mm; font-size: 11pt; color: #d4d4d8; }
.track { padding: 4mm 5mm; }
.track table { width: 100%; border-collapse: collapse; }
.track th { font-family: Sora; font-size: 9pt; color: #fafafa; text-align: center; font-weight: 600; padding: 1mm 0 3mm; }
.track th span { display: block; margin: 2mm auto 0; width: 22mm; border-bottom: 1px solid rgba(255,255,255,.25); height: 5mm; font: 500 7pt Inter; color: #71717a; text-align: left; }
.track td { border-top: 1px solid rgba(255,255,255,.08); padding: 3mm 0; text-align: center; }
.track td:first-child { text-align: left; }
.tname { display: flex; align-items: center; gap: 3mm; }
.track td:first-child b { display: block; font-size: 9.5pt; }
.track td:first-child span:not(.badge) { display: block; font-size: 8pt; color: #a1a1aa; }
.track i { display: inline-block; width: 7mm; height: 7mm; border: 1.5px solid rgba(250,204,21,.7); border-radius: 1.8mm; }

/* closing */
.nf { margin: 0; padding-left: 5mm; }
.nf li { margin-bottom: 1.8mm; }
.nf li::marker { color: #fb923c; }
.card h3 { font-size: 12pt; margin-bottom: 3mm; }
.stop { margin: 4mm 0 0; padding: 3.5mm 4mm; border-radius: 3mm; border: 1px solid rgba(251,146,60,.5); background: rgba(251,146,60,.08); color: #fafafa; }
.glow { background: linear-gradient(135deg, rgba(250,204,21,.16), rgba(255,255,255,.06) 55%); border-color: rgba(250,204,21,.3); }
.pitch { margin: 0; font-size: 11pt; line-height: 1.6; color: #e4e4e7; }
.facts { display: grid; grid-template-columns: repeat(3, 1fr); gap: 3mm; margin-top: 6mm; }
.facts div { background: rgba(0,0,0,.35); border-radius: 3mm; padding: 3.5mm; }
.facts b { display: block; font-family: Sora; font-size: 17pt; color: #FACC15; }
.facts span { font-size: 8.5pt; color: #a1a1aa; }
.cta { margin: 6mm 0 0; font-family: Sora; font-size: 13pt; color: #fafafa; font-weight: 600; }
.cta a { display: block; text-decoration: none; font-family: Inter; font-size: 10pt; font-weight: 500; color: #FACC15; margin-top: 1mm; }
.disc { margin: 8mm 0 0; font-size: 7.5pt; color: #71717a; line-height: 1.5; }
`;

function html(body: string) {
  return `<!doctype html><html><head><meta charset="utf-8"><style>${CSS}</style></head><body>${body}</body></html>`;
}

async function print(doc: string, out: string) {
  const require = createRequire(import.meta.url);
  const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
  const tmp = join(ROOT, 'scripts/booklet/.out.html');
  writeFileSync(tmp, doc);
  const browser = await chromium.launch({ channel: process.env.CHANNEL || 'chrome' });
  const page = await browser.newPage();
  await page.goto('file://' + tmp, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  mkdirSync(dirname(out), { recursive: true });
  await page.pdf({ path: out, format: 'A4', printBackground: true, preferCSSPageSize: true });
  if (process.env.SHOTS) {
    // PNG of each page, for checking the layout by eye.
    await page.setViewportSize({ width: 794, height: 1123 });
    const n = await page.locator('.page').count();
    for (let i = 0; i < n; i++) {
      await page.locator('.page').nth(i).screenshot({ path: join(process.env.SHOTS, `p${String(i + 1).padStart(2, '0')}.png`) });
    }
  }
  await browser.close();
  console.log('wrote', out);
}

await prepareImages();

// Pictures for the sign-up page and the emails.
//
// locked/<id>-<n>.webp   the three exercises a visitor has not unlocked yet.
//                        Blurred here, not in the browser, and named by number,
//                        so the page gives nothing away to anyone who looks.
// email/ex/<image>.jpg   one per exercise, for the tiles in email 1. JPEG,
//                        because some mail apps do not show WebP, and with the
//                        black lifted to the card colour so no edge shows.
async function pictures() {
  const sharp = createRequire(import.meta.url)('sharp');
  const src = (image: string) => join(ROOT, `public/guides/exercises/${image}.webp`);
  mkdirSync(join(ROOT, 'public/guides/locked'), { recursive: true });
  mkdirSync(join(ROOT, 'public/guides/email/ex'), { recursive: true });
  for (const id of ORDER) {
    const locked = GUIDES[id].exercises.filter((e) => e.image !== GUIDES[id].teaser);
    if (locked.length !== 3) throw new Error(`${id}: teaser must be the image of one of its four exercises`);
    for (const [i, e] of locked.entries()) {
      await sharp(src(e.image)).resize(480, 360).blur(20).webp({ quality: 60 }).toFile(join(ROOT, `public/guides/locked/${id}-${i + 1}.webp`));
    }
    for (const e of GUIDES[id].exercises) {
      await sharp(src(e.image))
        .resize(640, 480)
        .composite([{ input: { create: { width: 640, height: 480, channels: 3, background: '#1a1a1a' } }, blend: 'lighten' }])
        .jpeg({ quality: 82, mozjpeg: true })
        .toFile(join(ROOT, `public/guides/email/ex/${e.image}.jpg`));
    }
  }
  if (process.env.APP) {
    const data = Object.fromEntries(ORDER.map((id) => [id, GUIDES[id].exercises.map(({ name, dose, image }) => ({ name, dose, image }))]));
    writeFileSync(join(process.env.APP, 'src/app/lib/guide-exercises.json'), JSON.stringify(data, null, 2) + '\n');
  }
  console.log('wrote the sign-up and email pictures');
}

// The four exercises as one picture. Guide emails sent before 26 Dec 2026 show
// it from cmpdcollective.com/guides/email/<id>.jpg, so it stays up to date.
async function emailImage(id: string) {
  const guide = GUIDES[id];
  const tiles = guide.exercises
    .map(
      (e, i) => `
      <div class="et">
        <div class="ep"><img src="${img(e.image)}" alt=""><span class="badge">${i + 1}</span></div>
        <b>${esc(e.name)}</b><span>${esc(e.dose)}</span>
      </div>`,
    )
    .join('');
  const css = `
    @font-face { font-family: Sora; src: url(${file('scripts/booklet/sora.woff2')}) format('woff2'); font-weight: 100 900; }
    @font-face { font-family: Inter; src: url(${file('scripts/booklet/inter.woff2')}) format('woff2'); font-weight: 100 900; }
    html, body { margin: 0; background: #18181b; }
    .grid { width: 1040px; display: grid; grid-template-columns: 1fr 1fr; gap: 28px 24px; padding: 0 0 12px; }
    .ep { position: relative; }
    .ep img { width: 100%; aspect-ratio: 4 / 3; object-fit: cover; border-radius: 20px; display: block; }
    .badge { position: absolute; left: 16px; top: 16px; width: 48px; height: 48px; border-radius: 12px; background: #FACC15; color: #000;
      font: 700 26px Sora, sans-serif; display: flex; align-items: center; justify-content: center; }
    .et b { display: block; margin-top: 16px; font: 600 30px/1.2 Sora, sans-serif; color: #fafafa; }
    .et span:not(.badge) { display: block; margin-top: 6px; font: 400 25px Inter, sans-serif; color: #a1a1aa; }`;
  const require = createRequire(import.meta.url);
  const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
  const sharp = require('sharp');
  const tmp = join(ROOT, 'scripts/booklet/.out.html');
  writeFileSync(tmp, `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body><div class="grid">${tiles}</div></body></html>`);
  const browser = await chromium.launch({ channel: process.env.CHANNEL || 'chrome' });
  const page = await browser.newPage({ viewport: { width: 1040, height: 1200 } });
  await page.goto('file://' + tmp, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  const png = await page.locator('.grid').screenshot();
  await browser.close();
  mkdirSync(join(ROOT, 'public/guides/email'), { recursive: true });
  await sharp(png).jpeg({ quality: 80, mozjpeg: true }).toFile(join(ROOT, `public/guides/email/${id}.jpg`));
}

if (review) {
  // cover 1, review 2, then 4 pages per guide
  const first: Record<string, number> = {};
  ORDER.forEach((id, i) => (first[id] = 3 + i * 4));
  const body = cover(first) + reviewPage() + ORDER.map((id) => guidePages(id, first[id])).join('');
  await print(html(body), process.env.OUT || join(ROOT, 'scripts/booklet/starter-guides-review.pdf'));
} else if (mode === 'pictures') {
  await pictures();
} else {
  // ONLY=knee prints just one guide (handy with SHOTS to check a layout).
  for (const id of ORDER.filter((x) => !process.env.ONLY || x === process.env.ONLY)) {
    await print(html(guidePages(id, 1)), join(ROOT, `public/guides/${id}.pdf`));
    await emailImage(id);
  }
  await pictures();
}
