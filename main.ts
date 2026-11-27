// Deal Lantern's hand-in program (Node 22, standard library only).
//
// It hands the static site in: copies this repository's app/ and
// screenshots/ into the output directory and writes dossier.json there,
// built by the vendored make.fun library from those same files. The
// grader runs it twice and both runs must write identical bytes, so the
// program first empties the output directory's contents (never the
// directory itself — the grader runs as an unprivileged user and cannot
// remove a directory it does not own) and then copies fresh.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// Empty the output directory without removing it, then refill it.
mkdirSync(out, { recursive: true });
for (const entry of readdirSync(out)) {
  rmSync(join(out, entry), { recursive: true, force: true });
}
if (!existsSync(join(here, "app", "index.html"))) {
  throw new Error("app/index.html is missing — nothing to hand in");
}
cpSync(join(here, "app"), join(out, "app"), { recursive: true });
const shotDir = join(here, "screenshots");
const shotCount = existsSync(shotDir) ? readdirSync(shotDir).filter((f) => !f.startsWith(".")).length : 0;
if (shotCount < 3 || shotCount > 4) {
  throw new Error(`expected 3 or 4 screenshots, found ${shotCount}`);
}
mkdirSync(join(out, "screenshots"), { recursive: true });
if (existsSync(join(here, "screenshots"))) {
  cpSync(join(here, "screenshots"), join(out, "screenshots"), { recursive: true });
}

// The scorer's own caps, from the kit's reference/gate.json: only the
// text cap shapes the dossier's bytes; the rest refuse an entry the
// scorer would refuse anyway (more than 4 screenshots, one over 256 KiB,
// more than 993 files or 16 MiB under app/).
writeFileSync(
  join(out, "dossier.json"),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
