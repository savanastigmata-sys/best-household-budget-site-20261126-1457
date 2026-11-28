// Household Budget Planner — best-site-01 entry (Node 22, standard library only).
// The site is this directory's app/ folder: plain static files a browser opens at
// app/index.html (ES modules, CSS, no build step, no network at all). Its content
// is held in its own files: a budget calculator, a monthly planner, an expense
// tracker, three example household budgets with numbers that add up, and saving
// tips with a goal calculator — every control does what it says, and the charts
// are drawn from the numbers on screen.
//
// The program hands the site in: it copies app/ and screenshots/ from beside
// this file to /output and writes /output/dossier.json, the summary the judge
// reads (your screenshots, the first load's files and bytes, and your source),
// with the vendored make.fun library. Leave vendor/makefun-frontend.ts as it
// is: the scorer requires dossier.json to be byte for byte what its own copy
// writes. Before copying, this program validates the entry against the
// scorer's own caps, so a broken entry fails here instead of at grading.
//
// Screenshots live in screenshots/ (3 or 4 JPEGs, the first by name is the
// cover; one is a 390 x 844 phone view; shots.json says which views they were
// taken of). Serve it locally with `node serve.ts`, then open
// http://localhost:8080. Outside the grader's container, MAKEFUN_OUTPUT_DIR
// stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function fail(message: string): never {
  throw new Error(`household-budget entry refused: ${message}`);
}

// --- Pre-flight checks (the scorer's own caps, reference/gate.json) ---------
const MAX_SHOTS = 4;
const MAX_SHOT_BYTES = 262144;
const MAX_APP_FILES = 993;
const MAX_APP_BYTES = 16777216;

if (!existsSync(join(here, 'app', 'index.html'))) fail('app/index.html is missing');
if (!existsSync(join(here, 'vendor', 'makefun-frontend.ts'))) fail('vendor/makefun-frontend.ts is missing');
const shotsDir = join(here, 'screenshots');
if (!existsSync(shotsDir)) fail('screenshots/ is missing');
const shots = readdirSync(shotsDir)
  .filter((f) => /\.(png|jpe?g)$/i.test(f))
  .sort();
if (shots.length < 3) fail(`need at least 3 screenshots, found ${shots.length}`);
if (shots.length > MAX_SHOTS) fail(`at most ${MAX_SHOTS} screenshots, found ${shots.length}`);
for (const shot of shots) {
  const size = statSync(join(shotsDir, shot)).size;
  if (size > MAX_SHOT_BYTES) fail(`screenshot ${shot} is ${size} bytes, over the ${MAX_SHOT_BYTES} cap`);
}

function countApp(dir: string): { files: number; bytes: number } {
  let files = 0;
  let bytes = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) {
      const sub = countApp(p);
      files += sub.files;
      bytes += sub.bytes;
    } else {
      files += 1;
      bytes += statSync(p).size;
    }
  }
  return { files, bytes };
}
// The site must run from static files with no network: refuse the entry if
// any file under app/ references an external URL (a script, stylesheet,
// image, font or fetch). Internal anchors (#/...) and data: URIs are fine.
function assertNoNetwork(dir: string): void {
  const external = /(?:src|href)\s*=\s*["']https?:|\bfrom\s+["']https?:|fetch\(\s*["']https?:|url\(\s*["']https?:|https?:\/\/[a-z0-9-]+\.[a-z]{2,}/i;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) { assertNoNetwork(p); continue; }
    if (!/\.(html|js|css|json|svg)$/i.test(entry.name)) continue;
    if (external.test(readFileSync(p, 'utf8'))) fail(`app file ${p} references the network`);
  }
}
assertNoNetwork(join(here, 'app'));

const appStats = countApp(join(here, 'app'));
if (appStats.files > MAX_APP_FILES) fail(`app/ has ${appStats.files} files, over the ${MAX_APP_FILES} cap`);
if (appStats.bytes > MAX_APP_BYTES) fail(`app/ is ${appStats.bytes} bytes, over the ${MAX_APP_BYTES} cap`);

// --- Copy and build the dossier --------------------------------------------
mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// Only text_max_bytes shapes the bytes; the other caps above refuse an entry
// the scorer would refuse.
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, { text_max_bytes: 163840, screenshots: { max: MAX_SHOTS, max_bytes: MAX_SHOT_BYTES }, app_max_files: MAX_APP_FILES, app_max_bytes: MAX_APP_BYTES }),
);

console.log(
  `household-budget entry: app/ ${appStats.files} files, ${appStats.bytes} bytes; ` +
  `screenshots ${shots.join(', ')}; dossier.json written to ${out}`,
);
