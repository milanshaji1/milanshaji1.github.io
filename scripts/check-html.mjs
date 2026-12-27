/* What the built page holds before any script runs. Part of `npm run build:site`. */
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { numbers, works } from "../src/content.js";

const dist = (path) => new URL(`../dist/${path}`, import.meta.url);
const html = readFileSync(dist("index.html"), "utf8");
const meta = (name) => new RegExp(`<meta (?:name|property)="${name}" content="([^"]*)"`).exec(html)?.[1] ?? "";

test("the page is complete without JavaScript", () => {
  assert.match(html, /<h1[^>]*>Milan Shaji<\/h1>/);
  for (const section of ["work", "numbers", "info", "contact"]) {
    assert.ok(html.includes(`id="${section}"`), `${section} is in the first response`);
  }
  assert.match(html, /mailto:milan\.s\.shaji@gmail\.com/);
  assert.doesNotMatch(html, /opacity:0(?:;|")/);
  assert.equal(html.match(/<details\b/g).length, works.length);
});

test("every project links to its code, and every headline result to its source", () => {
  for (const { title, links } of works) {
    assert.ok(links.some(([, href]) => href.startsWith("https://github.com/milanshaji1/")), `${title} links to its repo`);
    for (const [, href] of links) assert.ok(html.includes(`href="${href}"`), href);
  }
  for (const { source } of numbers) {
    assert.match(source, /^https:\/\/github\.com\/milanshaji1\/[\w-]+\/(blob|tree)\/HEAD\//);
    assert.ok(html.includes(`href="${source}"`), source);
  }
});

test("search results and shared links give both degrees and the start date", () => {
  for (const text of [meta("description"), meta("og:description")]) {
    assert.match(text, /Data Science and Business graduate/);
    assert.match(text, /February 2027/);
    assert.ok(text.length <= 160, `${text.length} characters is cut short in search results`);
  }
  assert.match(html, /<title>Milan Shaji[^<]*Data Science and Business/);
  const person = JSON.parse(/<script type="application\/ld\+json">([^]*?)<\/script>/.exec(html)[1]);
  assert.equal(person.name, "Milan Shaji");
  assert.equal(person.alumniOf.name, "Queensland University of Technology");
});

test("the page and the resume agree that both degrees are finished", () => {
  const resume = readFileSync(new URL("../resume/resume.html", import.meta.url), "utf8");
  for (const text of [html, resume]) {
    assert.match(text, /Data Science and Business graduate/);
    assert.doesNotMatch(text, /finishing|final-year|expected graduation|\(in progress\)/i);
  }
});

test("every picture, icon and page the site points to was built", () => {
  const files = [...html.matchAll(/(?:src|href|poster)="\.\/([^"#]+)"/g)].map(([, path]) => path);
  assert.ok(files.length > works.length);
  for (const path of [...files, "404.html", "sitemap.xml", "robots.txt", "og.png"]) {
    if (path === "Milan-Shaji-Resume.pdf" || path === "og.png") continue; /* `npm run build` makes these */
    assert.ok(existsSync(dist(path)), path);
  }
  const sitemap = readFileSync(dist("sitemap.xml"), "utf8");
  for (const page of ["", "Milan-Shaji-Resume.pdf", "gold-coast-transport-evidence/"]) {
    assert.ok(sitemap.includes(`<loc>https://milanshaji.com/${page}</loc>`), page || "the front page");
  }
});
