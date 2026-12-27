/* Compares the project figures on the site, in its opening, on the share card
 * and in the resume with the results files in the project repos. Run
 * `npm run build:site` first.
 *
 *   npm run check:figures                       reads the repos on GitHub
 *   SOURCES=~/code npm run check:figures        reads copies in that folder
 *
 * To publish a new figure, add the words around it to CLAIMS and take the
 * number from a file. A percentage or an "N of M" that no claim covers fails
 * one of the last two tests. */
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { test } from "node:test";
import { claims as opening } from "../src/content.js";

const GITHUB = "https://raw.githubusercontent.com/milanshaji1";
const local = process.env.SOURCES;

async function read(repo, file) {
  if (local) return readFile(join(local, repo, file), "utf8");
  const response = await fetch(`${GITHUB}/${repo}/HEAD/${file}`);
  assert.ok(response.ok, `${repo}/${file} answered ${response.status}`);
  return response.text();
}

const ENTITIES = { amp: "&", quot: '"', lt: "<", gt: ">", ndash: "–", rsquo: "’", times: "×", middot: "·", "#x27": "'" };

/* The words a reader sees, on one line. */
const words = (html) =>
  html
    .replace(/<!--[^]*?-->/g, "")
    .replace(/<(script|style|svg)\b[^]*?<\/\1>/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&(#?\w+);/g, (entity, name) => ENTITIES[name] ?? entity)
    .replace(/\s+/g, " ");

const count = (n) => n.toLocaleString("en-AU");
const percent = (share, digits = 0) => `${(share * 100).toFixed(digits)}%`;
const SPELLED = { 12: "Twelve", 13: "Thirteen", 14: "Fourteen", 15: "Fifteen", 16: "Sixteen" };
const row = (rows, match) => rows.find((r) => Object.entries(match).every(([key, value]) => r[key] === value));

const recall = (result) => ({
  model: percent(result.lightgbm.recall_at_20pct),
  rule: percent(Math.max(result.climatological.recall_at_20pct, result.persistence_7d.recall_at_20pct)),
});

const CLAIMS = [
  {
    repo: "gold-coast-transport-evidence",
    files: ["evidence/results.json"],
    says({ quality, evaluation }) {
      const top = row(evaluation, { method: "count", k: 20 });
      const clusters = row(evaluation, { method: "density", k: 20 });
      const [caught, all] = [top.numerator, top.denominator];
      return {
        site: [
          `held ${caught} of its ${all} serious crashes in 2024`,
          `held ${caught} of that year's ${all} serious crashes`,
          `${caught} / ${all} serious crashes in 2024`,
          `${caught} / ${all} of the Gold Coast's serious crashes in 2024`,
          `DBSCAN clustering did no better, with ${clusters.numerator} in 2024`,
          `(${count(quality.analysis_crashes)} of them)`,
        ],
        opening: [`${caught}/${all} serious crashes caught · 20 squares`],
        card: [`${caught} / ${all} serious crashes in 2024`],
        resume: [
          `held ${caught} of its ${all} serious crashes in 2024`,
          `${count(quality.analysis_crashes)} casualty crashes`,
        ],
      };
    },
  },
  {
    repo: "gold-coast-transport-evidence",
    files: ["exports/roads.json", "evidence/results.json"],
    says({ concentration, cells }, { shortlist }) {
      const { area_share_pct, times_city_average } = row(concentration, { k: 20 });
      const area = `${area_share_pct.toFixed(2)}% of the city`;
      const times = `about ${Math.round(times_city_average)} times their share by area`;
      const state = shortlist.filter(({ rank, cell_id }) => rank <= 20 && cells[cell_id].manager === "state").length;
      return {
        site: [
          `20 squares, ${area}`,
          `The top 20 squares cover ${area}`,
          `ranked highest, ${area_share_pct.toFixed(2)}% of its area`,
          times,
          `${SPELLED[state]} of those squares are mostly on state-controlled roads`,
        ],
        card: [`were in ${area}`],
        resume: [area, times, `${state} of the 20 were mostly on state-controlled roads`],
      };
    },
  },
  {
    repo: "gold-coast-transport-evidence",
    files: ["evidence/forward-2025.json"],
    says({ scores }) {
      const all = row(scores, { list: "all", period: "2025", k: 20 });
      const council = row(scores, { list: "council", period: "2025", k: 20 });
      assert.equal(council.caught, 2 * council.caught_by_all, "the council list caught twice as many");
      return {
        site: [
          `the same squares held ${all.caught} of ${all.serious_crashes}`,
          `${all.caught} / ${all.serious_crashes} in 2025`,
          `caught ${council.caught} of ${council.serious_crashes} serious crashes on council roads, twice as many`,
          `${council.caught} v ${council.caught_by_all}`,
        ],
        resume: [
          `${all.caught} of ${all.serious_crashes} in 2025`,
          `caught ${council.caught} of ${council.serious_crashes} serious crashes on council roads in 2025, twice as many`,
        ],
      };
    },
  },
  {
    repo: "dispatch",
    files: ["reports/backtest_results.json"],
    says(result) {
      const { model, rule } = recall(result);
      return {
        site: [
          `The model caught ${model} of spike days in a five-month backtest, where the better rule caught ${rule}`,
          `${model} of price-spike days caught in the backtest (better simple rule: ${rule})`,
          `${model} of price-spike days caught in Dispatch's backtest. The better simple rule caught ${rule}`,
        ],
        opening: [`${model} spike-day recall · 5-mo backtest`],
        resume: [`caught ${model} of spike days in a five-month backtest, against ${rule} for the better one`],
      };
    },
  },
  {
    repo: "dispatch",
    files: ["reports/forward_test.json"],
    says(result) {
      const { model, rule } = recall(result);
      return {
        site: [
          `In the six months after that it caught ${model} against ${rule}`,
          `${model} in the six months after that (better simple rule: ${rule})`,
          `${model} in the six months after that. The better simple rule caught ${rule}`,
        ],
        resume: [`${model} against ${rule} in the six months after that`],
      };
    },
  },
  {
    repo: "dispatch",
    files: ["reports/run_log.jsonl"],
    says(log) {
      const runs = log.trim().split("\n").map((line) => JSON.parse(line));
      const days = new Set(runs.filter((run) => run.verified && run.date <= "2026-12-24").map((run) => run.date));
      return {
        site: [
          `${days.size} briefs published, every cited figure re-checked first`,
          `${days.size} briefs published, 3 July to 24 December 2026`,
          `${days.size} market briefs published by Dispatch`,
        ],
        card: [`${days.size}`],
        resume: [`${days.size} briefs`],
      };
    },
  },
  {
    repo: "dispatch",
    files: ["evals/results.json"],
    says({ summary: { n_correct, n_questions } }) {
      return {
        site: [`${n_correct} / ${n_questions} test questions`],
        opening: [`${n_correct}/${n_questions} llm evals green · live run`],
        resume: [`${n_correct} of ${n_questions} test questions`],
      };
    },
  },
  {
    repo: "dispatch",
    files: ["README.md"],
    says(text) {
      const [, all, pushed] = /^(\d+) tests: (\d+) run on every push/m.exec(text);
      return { opening: [`${pushed} tests on every push · ci`], resume: [`${all} automated tests`] };
    },
  },
  {
    repo: "paper-trail",
    files: ["docs/results/breakout.json"],
    says({ rules, spy, stocks }) {
      const settings = rules.filter((rule) => rule.stop === "trail");
      assert.equal(settings.length, 3, "three risk settings");
      const best = settings.reduce((a, b) => (b.groups.beatSpy > a.groups.beatSpy ? b : a));
      const { beatSpy, count: groups, returnPct } = best.groups;
      return {
        site: [
          `tested on ${groups} random groups of stocks: the best risk setting beat the S&P 500 in ${beatSpy}`,
          `dealt ${count(stocks.length)} stocks at random into ${groups} groups`,
          `beat an S&P 500 fund in ${beatSpy} of the ${groups}`,
          `Its middle group lost ${Math.abs(returnPct.median).toFixed(1)}% while the fund gained ${spy.returnPct.toFixed(1)}%`,
          `${beatSpy} / ${groups} random groups of stocks`,
        ],
        card: [`${beatSpy} / ${groups}`],
        resume: [`${beatSpy} of ${groups} random groups of stocks`],
      };
    },
  },
  {
    repo: "paper-trail",
    files: ["docs/results/momentum.json"],
    says({ tests, spy }) {
      const [hindsight, joined] = tests.slice(1).map((t) => `${t.wholeList.cagrPct.median.toFixed(1)}%`);
      return {
        site: [
          `made ${hindsight} a year fell to ${joined}`,
          `${hindsight} → ${joined}`,
          `(S&P 500 fund: ${spy.cagrPct.toFixed(1)}%)`,
        ],
        resume: [`from ${hindsight} a year to ${joined}`],
      };
    },
  },
  {
    repo: "paper-trail",
    files: ["README.md"],
    says(text) {
      const [, stocks, coins] = /scans about ([\d,]+) US stocks and (\d+) cryptocurrencies/.exec(text);
      return {
        site: [`about ${stocks} US stocks every minute and ${coins} cryptocurrencies`],
        resume: [`about ${stocks} US stocks`],
      };
    },
  },
];

const here = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");
const page = await here("dist/index.html");
const text = {
  site: words(page),
  opening: opening.map(({ n, label, src }) => `${n} ${label} · ${src}`),
  card: words(await here("scripts/og-card.html")),
  resume: words(await here("resume/resume.html")),
};

const claims = await Promise.all(
  CLAIMS.map(async ({ repo, files, says }) => {
    const name = `${repo}: ${files.join(", ")}`;
    try {
      const sources = await Promise.all(files.map((file) => read(repo, file)));
      return { name, phrases: says(...sources.map((text, i) => (files[i].endsWith(".json") ? JSON.parse(text) : text))) };
    } catch (error) {
      return { name, phrases: {}, error };
    }
  })
);

for (const { name, phrases, error } of claims) {
  test(name, () => {
    if (error) throw error;
    const missing = Object.entries(phrases).flatMap(([place, list]) =>
      list.filter((phrase) => !text[place].includes(phrase)).map((phrase) => `${place}: ${phrase}`)
    );
    assert.deepEqual(missing, []);
  });
}

test("no figure in the opening is left unchecked", () => {
  const checked = claims.flatMap(({ phrases }) => phrases.opening ?? []);
  assert.deepEqual(text.opening.filter((figure) => !checked.includes(figure)), []);
});

test("no figure on the site is left unchecked", () => {
  const projects = page.slice(page.indexOf('id="work"'), page.indexOf('id="info"'));
  const checked = claims.flatMap(({ phrases }) => phrases.site ?? []);
  const rest = checked.reduce((left, phrase) => left.replaceAll(phrase, " "), words(projects));
  assert.deepEqual(rest.match(/[\d.,]+\s?%|\d[\d,]* (?:of|\/) (?:its |the |that year's )?\d[\d,]*/g) ?? [], []);
});
