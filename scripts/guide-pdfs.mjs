#!/usr/bin/env node
// Prints each free guide's page to public/guides/<id>.pdf, the file behind
// the "Save the PDF" button. Run it after changing app/guides.ts, with the
// site running locally:
//
//   npm run dev -- --port 3177
//   BASE=http://localhost:3177 node scripts/guide-pdfs.mjs
//
// Needs Playwright with Chromium. It is not a dependency of the site, so point
// PLAYWRIGHT at any install: PLAYWRIGHT=/path/to/node_modules/playwright

import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');

const BASE = process.env.BASE || 'http://localhost:3177';
const GUIDES = ['knee', 'shoulder', 'lower-back', 'hip', 'neck', 'return'];

mkdirSync('public/guides', { recursive: true });
// The installed Google Chrome by default, so no browser download is needed.
const browser = await chromium.launch({ channel: process.env.CHANNEL || 'chrome' });
const page = await browser.newPage({ viewport: { width: 820, height: 1100 } });
for (const id of GUIDES) {
  await page.goto(`${BASE}/guides/${id}/read`, { waitUntil: 'networkidle' });
  await page.emulateMedia({ media: 'print' });
  await page.pdf({
    path: `public/guides/${id}.pdf`,
    format: 'A4',
    printBackground: true,
    margin: { top: '0', bottom: '0', left: '0', right: '0' },
    // A touch smaller than the screen, so a guide fits on two pages.
    scale: 0.8,
  });
  console.log(`public/guides/${id}.pdf`);
}
await browser.close();
