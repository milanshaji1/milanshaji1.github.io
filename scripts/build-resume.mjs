/* Prints resume/resume.html to public/Milan-Shaji-Resume.pdf.
 *
 * The layout is tuned to fill two pages, so this fails if a change pushes it
 * to three: better a failed build than a bad PDF. */
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { findChrome } from "./chrome.mjs";

const source = new URL("../resume/resume.html", import.meta.url);
const out = fileURLToPath(new URL("../public/Milan-Shaji-Resume.pdf", import.meta.url));
const PAGES = 2;

mkdirSync(dirname(out), { recursive: true });
rmSync(out, { force: true });
execFileSync(
  findChrome(),
  ["--headless", "--disable-gpu", "--no-pdf-header-footer", `--print-to-pdf=${out}`, source.href],
  { stdio: "pipe" }
);

/* Counted straight from the file, so it needs no PDF library. */
const pages = readFileSync(out).toString("latin1").match(/\/Type\s*\/Page[^s]/g)?.length ?? 0;
if (pages !== PAGES) {
  rmSync(out);
  throw new Error(
    `The resume is ${pages} pages and should be ${PAGES}. Tighten the @page margin, the line height ` +
      "or the .entry spacing in resume.html before cutting any content."
  );
}
console.log(`[resume] Built public/Milan-Shaji-Resume.pdf (${pages} pages)`);
