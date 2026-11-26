// NusaStat entry program (Node 22, standard library only).
// Copies app/ and screenshots/ from this repository to the output directory
// and writes /output/dossier.json with buildDossier from the kit's dossier
// library, so the sealed scorer can check the hand-in byte for byte.
import { buildDossier } from "./vendor/makefun-frontend.ts";
import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

function copyTree(fromDir: string, toDir: string): void {
  mkdirSync(toDir, { recursive: true });
  cpSync(fromDir, toDir, { recursive: true, dereference: false });
}

function main(): void {
  const repoRoot = new URL(".", import.meta.url).pathname;
  const appDir = join(repoRoot, "app");
  const shotsDir = join(repoRoot, "screenshots");
  if (!existsSync(appDir)) {
    throw new Error("app/ is missing from the repository");
  }
  if (!existsSync(shotsDir)) {
    throw new Error("screenshots/ is missing from the repository");
  }
  mkdirSync(outDir, { recursive: true });
  copyTree(appDir, join(outDir, "app"));
  copyTree(shotsDir, join(outDir, "screenshots"));
  const dossier = buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  });
  writeFileSync(join(outDir, "dossier.json"), dossier);
}

main();
