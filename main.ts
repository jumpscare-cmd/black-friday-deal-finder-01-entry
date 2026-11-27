// Entry hand-in for black-friday-deal-finder-01 (Node 22, standard library
// only). The site lives in app/ next to this file: plain static files, no
// build step, no network loads. This program copies app/ and screenshots/
// into the output directory and writes dossier.json there, using the
// vendored make.fun library (vendor/makefun-frontend.ts, left untouched),
// which is the summary the judge reads. Run it as:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Outside the grader MAKEFUN_OUTPUT_DIR stands in for /output; inside the
// grader it is unset and /output is used. The program runs twice and must
// write identical bytes both times, so it does nothing time- or
// order-dependent: plain recursive copies, then one dossier write.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outDir, { recursive: true });
cpSync(join(repoRoot, 'app'), join(outDir, 'app'), { recursive: true });
mkdirSync(join(outDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
}

// Caps mirror the gate's own limits (see the kit's RULES.txt): at most 4
// screenshots of 256 KiB each, app/ within 993 files and 16 MiB, and the
// dossier text capped at 160 KiB.
writeFileSync(
  join(outDir, 'dossier.json'),
  buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
