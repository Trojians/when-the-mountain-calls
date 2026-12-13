// Hand-in program for When the Mountain Calls (Node 22, standard library only).
//
// The grader runs this file from a read-only copy of the repository and
// expects three things to appear in the output directory: the static game
// under game/, the screenshots under screenshots/, and dossier.json built
// from those two trees by the vendored make.fun library. Locally the same
// run works by pointing MAKEFUN_OUTPUT_DIR at a scratch folder:
//
//   MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Two runs over the same repository must produce identical bytes, so this
// program copies files verbatim, never stamps times or random names into
// anything, and lets the library decide every byte of the dossier.

import * as fs from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";
import * as dossierLib from "./vendor/makefun-game.ts";

// Where the repository lives: the folder holding this file, wherever the
// process happens to be started from.
const repoRoot = path.dirname(fileURLToPath(import.meta.url));

// Where the hand-in goes. The sandbox mounts a writable /output; a local
// run substitutes its own directory through the environment.
const outputRoot = path.resolve(process.env.MAKEFUN_OUTPUT_DIR ?? "/output");

// The gate's caps, restated so a local run refuses exactly what the
// server-side gate would refuse. Only the text cap shapes the dossier
// bytes; the rest are early, readable failures instead of a silent zero.
const gateCaps: dossierLib.DossierCaps = {
  text_max_bytes: 160 * 1024,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
};

/**
 * Make one path we created readable by whoever collects the output.
 * Directories become 0755 and plain files 0644. This is only ever called
 * on entries inside the output directory that this program copied or
 * wrote itself -- never on the output directory, which belongs to the
 * platform and may not be ours to chmod.
 */
function openUpPermissions(target: string): void {
  const info = fs.lstatSync(target);
  if (info.isDirectory()) {
    fs.chmodSync(target, 0o755);
    for (const child of fs.readdirSync(target)) {
      openUpPermissions(path.join(target, child));
    }
  } else if (info.isFile()) {
    fs.chmodSync(target, 0o644);
  }
}

/**
 * Remove a previous hand-in tree so stale files from an earlier local run
 * cannot leak into this one. A symlink is unlinked, never followed.
 */
function clearPreviousTree(target: string): void {
  let info: fs.Stats;
  try {
    info = fs.lstatSync(target);
  } catch {
    return; // Nothing there yet: the usual case in the sandbox.
  }
  if (info.isSymbolicLink() || !info.isDirectory()) {
    fs.unlinkSync(target);
    return;
  }
  openUpPermissions(target); // A copied tree may be read-only; loosen first.
  fs.rmSync(target, { recursive: true, force: true });
}

/**
 * Copy one repository folder (game/ or screenshots/) into the output.
 * Returns false when the repository has no such folder.
 */
function mirrorFolder(name: string): boolean {
  const source = path.join(repoRoot, name);
  const destination = path.join(outputRoot, name);
  clearPreviousTree(destination);
  if (!fs.existsSync(source)) return false;
  fs.cpSync(source, destination, { recursive: true });
  openUpPermissions(destination);
  return true;
}

/**
 * A short, human-readable account of what is sitting in the output, used
 * when the library refuses to build a dossier. The library stops at its
 * first complaint; this lists the obvious measurements beside it so the
 * fix is usually visible in one local run.
 */
function describeOutput(): string[] {
  const lines: string[] = [];
  const walk = (dir: string, prefix: string): { files: number; bytes: number } => {
    let files = 0;
    let bytes = 0;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        const sub = walk(full, `${prefix}${entry.name}/`);
        files += sub.files;
        bytes += sub.bytes;
      } else if (entry.isFile()) {
        files += 1;
        bytes += fs.lstatSync(full).size;
      } else {
        lines.push(`  ${prefix}${entry.name}: not a plain file or directory`);
      }
    }
    return { files, bytes };
  };
  for (const name of ["game", "screenshots"]) {
    const dir = path.join(outputRoot, name);
    if (!fs.existsSync(dir)) {
      lines.push(`  ${name}/: missing from the output`);
      continue;
    }
    const totals = walk(dir, `${name}/`);
    lines.push(`  ${name}/: ${totals.files} files, ${totals.bytes} bytes in all`);
  }
  const indexPage = path.join(outputRoot, "game", "index.html");
  if (!fs.existsSync(indexPage)) {
    lines.push("  game/index.html: missing (the page a browser opens first)");
  }
  return lines;
}

function handIn(): number {
  // Refuse a hand-in aimed at the repository itself: clearing previous
  // trees there would eat the very game being handed in. The sandbox
  // never does this; a mistyped local MAKEFUN_OUTPUT_DIR might.
  const sourceDirs = ["game", "screenshots", "vendor"].map((part) =>
    path.join(repoRoot, part),
  );
  const aimedAtSource =
    outputRoot === repoRoot ||
    sourceDirs.some((dir) => outputRoot === dir || outputRoot.startsWith(dir + path.sep));
  if (aimedAtSource) {
    console.error(`main.ts: output ${outputRoot} overlaps the source tree; refusing`);
    return 1;
  }
  fs.mkdirSync(outputRoot, { recursive: true });

  mirrorFolder("game");
  if (!mirrorFolder("screenshots")) {
    // The dossier builder expects the folder to exist even when the
    // repository forgot its screenshots; its refusal then names the
    // real problem instead of a missing directory.
    fs.mkdirSync(path.join(outputRoot, "screenshots"), { recursive: true });
    openUpPermissions(path.join(outputRoot, "screenshots"));
  }

  const dossierPath = path.join(outputRoot, "dossier.json");
  clearPreviousTree(dossierPath);
  let dossierBytes: string | Buffer;
  try {
    dossierBytes = dossierLib.buildDossier(outputRoot, gateCaps);
  } catch (err) {
    if (!(err instanceof dossierLib.DossierError)) throw err;
    console.error(`main.ts: dossier refused: ${err.message}`);
    for (const line of describeOutput()) console.error(line);
    return 1;
  }
  fs.writeFileSync(dossierPath, dossierBytes);
  openUpPermissions(dossierPath);
  const written = Buffer.byteLength(dossierBytes);
  console.log(`hand-in complete: game/, screenshots/, dossier.json (${written} bytes)`);
  return 0;
}

process.exitCode = handIn();
