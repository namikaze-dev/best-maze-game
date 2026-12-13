// Lantern Labyrinth — entry packager.
//
// Copies the playable game and its screenshots into the output
// directory the platform hands us, then asks the vendored kit to
// build the dossier that describes this entry. Run with Node 22:
//   node main.ts

import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The bounty gate's limits for this entry.
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  mkdirSync(outDir, { recursive: true });
  for (const folder of ['game', 'screenshots']) {
    cpSync(join(here, folder), join(outDir, folder), { recursive: true });
  }
  const dossier = buildDossier(here, caps);
  writeFileSync(join(outDir, 'dossier.json'), dossier);
  console.log(`Lantern Labyrinth packaged into ${outDir} (dossier ${dossier.length} bytes)`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`dossier rejected: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
