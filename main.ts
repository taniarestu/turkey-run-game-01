// main.ts — the entry program for TURKEY RUN: Gobble Dash.
// Node 22, standard library only. It copies game/ and screenshots/ from
// this repository into /output (MAKEFUN_OUTPUT_DIR outside the grader) and
// writes /output/dossier.json with buildDossier from vendor/makefun-game.ts,
// exactly as the bounty contract asks. It never deletes /output itself:
// the grader mounts it, so it only creates the directory and writes files.
import { buildDossier } from './vendor/makefun-game.ts';
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const rootDir = new URL('.', import.meta.url).pathname;

function copyTree(src: string, dest: string): void {
  mkdirSync(dest, { recursive: true });
  for (const entry of readdirSync(src, { withFileTypes: true })) {
    const from = join(src, entry.name);
    const to = join(dest, entry.name);
    if (entry.isDirectory()) {
      copyTree(from, to);
    } else if (entry.isFile()) {
      cpSync(from, to);
    }
  }
}

function main(): void {
  mkdirSync(outDir, { recursive: true });
  // Copy the game and the screenshots fresh; stale files from an earlier
  // run must not survive, so clear only the two directories we own.
  for (const name of ['game', 'screenshots']) {
    const target = join(outDir, name);
    if (existsSync(target) && statSync(target).isDirectory()) {
      rmSync(target, { recursive: true, force: true });
    }
    copyTree(join(rootDir, name), target);
  }
  const dossier = buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
  });
  writeFileSync(join(outDir, 'dossier.json'), dossier);
  console.log(`wrote ${outDir}/dossier.json (${dossier.length} bytes)`);
}

main();
