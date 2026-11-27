// GOBBLE DASH — Hand-in script for make.fun bounty turkey-run-game-01
// Copies game/ and screenshots/ to /output (or $MAKEFUN_OUTPUT_DIR) and writes /output/dossier.json.

import { cpSync, mkdirSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

// Paths are relative to this script, not the process working directory:
// the grader runs `node /bot/main.ts` from an arbitrary cwd.
const here = dirname(fileURLToPath(import.meta.url));

const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
mkdirSync(outputDir, { recursive: true });

console.log(`Building dossier for GOBBLE DASH into ${outputDir}...`);

// Copy game/ and screenshots/ if they exist
const gameSrc = resolve(here, 'game');
const gameDest = resolve(outputDir, 'game');
if (existsSync(gameSrc)) {
  cpSync(gameSrc, gameDest, { recursive: true });
  console.log('Copied game/ to output.');
}

const shotsSrc = resolve(here, 'screenshots');
const shotsDest = resolve(outputDir, 'screenshots');
if (existsSync(shotsSrc)) {
  cpSync(shotsSrc, shotsDest, { recursive: true });
  console.log('Copied screenshots/ to output.');
}

// Build and write dossier.json
try {
  const dossierBytes = buildDossier(outputDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 524288 },
    game_max_files: 993,
    game_max_bytes: 50331648,
  });
  
  const dossierPath = resolve(outputDir, 'dossier.json');
  // Write dossier bytes
  await import('node:fs/promises').then(fs => fs.writeFile(dossierPath, dossierBytes));
  console.log('Successfully wrote dossier.json!');
} catch (err) {
  console.error('Failed to build dossier:', err);
  process.exit(1);
}
