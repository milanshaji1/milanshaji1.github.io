/* What a visitor gets from the built site, checked in Chrome.
 * Run `npm run build:site` first, then `npm run check:browser`. */
import assert from "node:assert/strict";
import { after, before, describe, test } from "node:test";
import { preview } from "vite";
import { claims, works } from "../src/content.js";
import { openBrowser } from "./chrome.mjs";

const LAPTOP = { width: 1440, height: 900 };
const PHONE = { width: 390, height: 844 };
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

let browser, server, home;

/* Each check has its own page, so several can run at once. One that is still
   waiting after three minutes fails. */
describe("the built site", { concurrency: 5, timeout: 180_000 }, () => {
  before(async () => {
    server = await preview({ preview: { port: 4178, strictPort: false }, logLevel: "warn" });
    home = server.resolvedUrls.local[0];
    browser = await openBrowser();
  });
  after(async () => {
    await browser?.close();
    await server?.close();
  });

  /* Opens the site, waits for the opening to finish, and closes the page
     whatever the check decides. */
  async function visit({ size = LAPTOP, path = "", still = false, media = "", setup }, check) {
    const page = await browser.newPage();
    try {
      const phone = size.width < 700;
      await page.send("Emulation.setDeviceMetricsOverride", { ...size, deviceScaleFactor: 1, mobile: phone });
      await page.send("Emulation.setTouchEmulationEnabled", { enabled: phone });
      await page.send("Emulation.setEmulatedMedia", {
        media,
        features: [{ name: "prefers-reduced-motion", value: still ? "reduce" : "no-preference" }],
      });
      await setup?.(page);
      await page.send("Page.navigate", { url: home + path });
      await page.evaluate(async () => {
        const root = () => document.getElementById("root");
        const started = () => root() && Object.keys(root()).some((key) => key.startsWith("__reactContainer"));
        while (document.readyState !== "complete" || !started()) {
          await new Promise((resolve) => setTimeout(resolve, 20));
        }
      });
      await pause(150);
      await page.evaluate(async () => {
        while (document.querySelector(".preloader")) await new Promise((resolve) => setTimeout(resolve, 50));
        const arriving = document.getElementById("top").getAnimations({ subtree: true });
        const timed = arriving.filter((a) => a.timeline === document.timeline && a.effect.getTiming().iterations === 1);
        await Promise.all(timed.map((a) => a.finished));
      });
      await check(page);
    } finally {
      await page.close();
    }
  }

  /* The text and links someone can see without scrolling. */
  const firstScreen = () => {
    const seen = (element) => {
      const box = element.getBoundingClientRect();
      const middle = [box.left + box.width / 2, box.top + box.height / 2];
      if (!box.width || !box.height || box.top < 0 || box.bottom > innerHeight) return false;
      if (Number(getComputedStyle(element).opacity) < 0.9) return false;
      const top = document.elementFromPoint(...middle);
      return Boolean(top) && (element.contains(top) || top.contains(element));
    };
    const text = [...document.querySelectorAll("#top h1, #top p, #top li, #top span")].filter(seen);
    const links = [...document.querySelectorAll("#top a[href]")].filter(seen);
    return { text: text.map((e) => e.textContent).join(" "), links: links.map((a) => a.href) };
  };

  for (const [device, size] of [["laptop", LAPTOP], ["phone", PHONE]]) {
    test(`a ${device} shows both degrees, the start date, the location and the main links without scrolling`, () =>
      visit({ size }, async (page) => {
        const { text, links } = await page.evaluate(firstScreen);
        for (const phrase of [/data science and business graduate/i, /february 2027/i, /gold coast/i, /relocat/i, /australian\scitizen/i]) {
          assert.match(text, phrase);
        }
        for (const link of [/Milan-Shaji-Resume\.pdf$/, /linkedin\.com\/in\//, /github\.com\/milanshaji1$/]) {
          assert.ok(links.some((href) => link.test(href)), `${link} is visible`);
        }
      }));

    test(`opening a second project on a ${device} does not move it off the screen`, () =>
      visit({ size }, async (page) => {
        const place = await page.evaluate(async () => {
          const rows = [...document.querySelectorAll("#work summary")];
          for (const row of rows.slice(0, 2)) {
            row.scrollIntoView({ block: "center", behavior: "instant" });
            if (!row.parentElement.open) row.click();
            await new Promise((resolve) => setTimeout(resolve, 400));
          }
          return { top: rows[1].getBoundingClientRect().top, height: innerHeight };
        });
        assert.ok(place.top >= 0 && place.top < place.height, `the title is at ${Math.round(place.top)} px`);
      }));
  }

  for (const width of [320, 390, 768, 1024, 1440]) {
    test(`the page does not scroll sideways at ${width} px, with every project open`, () =>
      visit({ size: { width, height: 800 } }, async (page) => {
        const extra = await page.evaluate(() => {
          document.querySelectorAll("details").forEach((row) => (row.open = true));
          return document.documentElement.scrollWidth - innerWidth;
        });
        assert.ok(extra <= 0, `${extra} px too wide`);
      }));
  }

  for (const { id } of works) {
    test(`the address #${id} opens that project`, () =>
      visit({ path: `#${id}`, still: true }, async (page) => {
        await pause(200);
        const row = await page.evaluate((id) => {
          const element = document.getElementById(id);
          return element && { open: element.querySelector("details").open, top: element.getBoundingClientRect().top };
        }, id);
        assert.ok(row, `#${id} exists`);
        assert.ok(row.open, `#${id} is open`);
        assert.ok(Math.abs(row.top) < 200, `#${id} is at ${Math.round(row.top)} px`);
      }));
  }

  test("each project shows its result before it is opened", () =>
    visit({ size: PHONE }, async (page) => {
      const headings = await page.evaluate(() =>
        [...document.querySelectorAll("#work summary")].map((row) => row.innerText)
      );
      works.forEach((work, i) => assert.ok(headings[i].includes(work.result), work.title));
    }));

  test("printing keeps every project description", () =>
    visit({ media: "print", still: true }, async (page) => {
      const printed = await page.evaluate(() =>
        [...document.querySelectorAll("#work details")].map((row) =>
          [...row.querySelectorAll("p")].every((p) => p.getBoundingClientRect().height > 0 && p.checkVisibility())
        )
      );
      assert.deepEqual(printed, works.map(() => true));
    }));

  /* The print styles open every project in Chrome. Safari and Firefox need the
     projects themselves to be open. */
  test("printing opens every project, then puts them back", () =>
    visit({}, async (page) => {
      const open = () => page.evaluate(() => [...document.querySelectorAll("#work details")].map((row) => row.open));
      const before = await open();
      await page.evaluate(() => void dispatchEvent(new Event("beforeprint")));
      assert.ok((await open()).every(Boolean), "every project is open while printing");
      await page.evaluate(() => void dispatchEvent(new Event("afterprint")));
      assert.deepEqual(await open(), before);
    }));

  test("the printed site is eight A4 pages at most, without the clip's empty box", () =>
    visit({}, async (page) => {
      const { data } = await page.send("Page.printToPDF", { paperWidth: 8.27, paperHeight: 11.69 });
      const pages = Buffer.from(data, "base64").toString("latin1").match(/\/Type\s*\/Page[^s]/g).length;
      assert.ok(pages <= 8, `${pages} pages`);
      await page.send("Emulation.setEmulatedMedia", { media: "print" });
      assert.equal(await page.evaluate(() => document.querySelector("video").checkVisibility()), false);
    }));

  test("the opening counts its figures in, lifts, and leaves the first screen in place", () => {
    const record = () => {
      const seen = (window.opening = { counts: [], figures: [] });
      const look = () => {
        const curtain = document.querySelector(".preloader");
        if (curtain) {
          seen.start ??= performance.now();
          seen.end = performance.now();
          const count = curtain.querySelector("ul ~ p").textContent;
          if (count !== seen.counts.at(-1)) seen.counts.push(count);
          seen.figures = [...curtain.querySelectorAll("li")].map((row) => row.firstChild.textContent);
        }
        requestAnimationFrame(look);
      };
      look();
    };
    const setup = (page) => page.send("Page.addScriptToEvaluateOnNewDocument", { source: `(${record})()` });
    return visit({ setup }, async (page) => {
      const { counts, figures, start, end } = await page.evaluate(() => window.opening);
      assert.deepEqual(counts, [0, 1, 2, 3, 4].map((n) => `${n}/4 verified`));
      assert.deepEqual(figures, claims.map((claim) => claim.n));
      assert.ok(end - start > 2000 && end - start < 4000, `it took ${Math.round(end - start)} ms`);
      const settled = await page.evaluate(() =>
        [...document.querySelectorAll(".hero header, .hero-nav, .hero-intro, .hero-marquee")].map((part) => {
          const { opacity, transform } = getComputedStyle(part);
          return `${opacity} ${transform}`;
        })
      );
      assert.deepEqual(settled, Array(4).fill("1 none"));
    });
  });

  test("a visitor who asks for less motion gets the page at once, and nothing on it moves", () =>
    visit({ still: true }, async (page) => {
      const { covered, moving } = await page.evaluate(() => ({
        covered: Boolean(document.querySelector(".preloader")),
        moving: document.getAnimations().map((a) => a.animationName ?? a.id),
      }));
      assert.deepEqual({ covered, moving }, { covered: false, moving: [] });
    }));

  test("a saved light theme is there before the site's script runs", async () => {
    const page = await browser.newPage();
    try {
      await page.send("Network.enable");
      await page.send("Network.setBlockedURLs", { urls: ["*.js"] });
      await page.send("Page.addScriptToEvaluateOnNewDocument", {
        source: `localStorage.setItem("ms-theme", "light"); localStorage.setItem("ms-font", "mono")`,
      });
      await page.send("Page.navigate", { url: home });
      await pause(400);
      const { theme, font } = await page.evaluate(() => ({ ...document.documentElement.dataset }));
      assert.deepEqual({ theme, font }, { theme: "light", font: "mono" });
    } finally {
      await page.close();
    }
  });

  for (const theme of ["dark", "light"]) {
    test(`text is dark or light enough to read in the ${theme} theme`, () =>
      visit(
        {
          still: true,
          setup: (page) =>
            page.send("Page.addScriptToEvaluateOnNewDocument", {
              source: `localStorage.setItem("ms-theme", "${theme}")`,
            }),
        },
        async (page) => {
          const faint = await page.evaluate(async () => {
            document.querySelectorAll("details").forEach((row) => (row.open = true));
            await new Promise((resolve) => setTimeout(resolve, 600));
            const parse = (colour) => colour.match(/[\d.]+/g).map(Number);
            const light = ([r, g, b]) => {
              const part = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
              return 0.2126 * part(r) + 0.7152 * part(g) + 0.0722 * part(b);
            };
            const behind = (element) => {
              for (let e = element; e; e = e.parentElement) {
                const colour = parse(getComputedStyle(e).backgroundColor);
                if (colour[3] !== 0) return colour;
              }
              return [255, 255, 255];
            };
            const problems = new Set();
            for (const element of document.querySelectorAll("body *")) {
              const words = [...element.childNodes].some((n) => n.nodeType === 3 && n.data.trim());
              /* The side switches blend with whatever is behind them, so their
                 colours are checked by hand in global.css. */
              if (!words || !element.checkVisibility() || element.closest(".toggles-side, svg, script")) continue;
              const style = getComputedStyle(element);
              const [a, b] = [light(parse(style.color)), light(behind(element))].sort((x, y) => y - x);
              const ratio = (a + 0.05) / (b + 0.05);
              const large = parseFloat(style.fontSize) >= 24;
              if (ratio < (large ? 3 : 4.5)) problems.add(`${ratio.toFixed(2)}: ${element.textContent.trim().slice(0, 40)}`);
            }
            return [...problems];
          });
          assert.deepEqual(faint, []);
        }
      ));
  }

  test("images are shown whole and large enough to read", () =>
    visit({}, async (page) => {
      const images = await page.evaluate(async () => {
        document.querySelectorAll("details").forEach((row) => (row.open = true));
        const all = [...document.querySelectorAll("#work img")];
        await Promise.all(all.map((img) => { img.loading = "eager"; return img.decode(); }));
        return all.map((img) => {
          const box = img.getBoundingClientRect();
          return { src: img.currentSrc, width: box.width, crop: Math.abs(box.width / box.height / (img.naturalWidth / img.naturalHeight) - 1) };
        });
      });
      assert.ok(images.length >= works.length);
      for (const { src, width, crop } of images) {
        assert.ok(crop < 0.02, `${src} is cropped by ${Math.round(crop * 100)}%`);
        assert.ok(width >= 700, `${src} is only ${Math.round(width)} px wide`);
      }
    }));

  test("a video loads only when someone plays it", () =>
    visit({}, async (page) => {
      const clip = await page.evaluate(async () => {
        const video = document.querySelector("#work video");
        video.closest("details").open = true;
        video.scrollIntoView();
        await new Promise((resolve) => setTimeout(resolve, 500));
        const before = { loaded: video.readyState > 0, still: Boolean(video.poster), controls: video.controls };
        await video.play();
        return { ...before, plays: !video.paused, silent: !video.webkitAudioDecodedByteCount };
      });
      assert.deepEqual(clip, { loaded: false, still: true, controls: true, plays: true, silent: true });
    }));

  for (const width of [1440, 1024, 768, 390]) {
    test(`the numbers grid has no empty cells at ${width} px`, () =>
      visit({ size: { width, height: 900 }, still: true }, async (page) => {
        const empty = await page.evaluate(() => {
          const grid = document.querySelector(".numbers-grid");
          const box = grid.getBoundingClientRect();
          const filled = [...grid.children].reduce((sum, cell) => {
            const { width, height } = cell.getBoundingClientRect();
            return sum + width * height;
          }, 0);
          return 1 - filled / (box.width * box.height);
        });
        assert.ok(empty < 0.03, `${Math.round(empty * 100)}% empty`);
      }));
  }

  test("a laptop reads the resume in place, and focus returns to the link", () =>
    visit({}, async (page) => {
      const result = await page.evaluate(async () => {
        const settle = () => new Promise((resolve) => setTimeout(resolve, 500));
        const link = document.querySelector('#top a[href$="Resume.pdf"]');
        link.focus();
        link.click();
        await settle();
        const dialog = document.querySelector("dialog");
        const opened = Boolean(dialog?.open);
        const small = [...dialog.querySelectorAll("header a, header button")]
          .map((control) => control.getBoundingClientRect().height)
          .filter((height) => height < 24);
        dialog.querySelector("button").click();
        await settle();
        return { opened, small, closed: !document.querySelector("dialog")?.open, focused: document.activeElement === link };
      });
      assert.deepEqual(result, { opened: true, small: [], closed: true, focused: true });
    }));

  test("a phone goes straight to the resume, because many cannot show a PDF inside a page", () =>
    visit({ size: PHONE }, async (page) => {
      const result = await page.evaluate(async () => {
        let followed = false;
        addEventListener("click", (event) => { followed = !event.defaultPrevented; event.preventDefault(); });
        document.querySelector('#top a[href$="Resume.pdf"]').click();
        await new Promise((resolve) => setTimeout(resolve, 300));
        return { followed, dialog: Boolean(document.querySelector("dialog")?.open) };
      });
      assert.deepEqual(result, { followed: true, dialog: false });
    }));

  test("a phone can change the theme", () =>
    visit({ size: PHONE }, async (page) => {
      const theme = await page.evaluate(async () => {
        const button = [...document.querySelectorAll("button")].find(
          (b) => b.checkVisibility() && b.textContent.trim().toLowerCase() === "light"
        );
        button?.click();
        await new Promise((resolve) => setTimeout(resolve, 100));
        return document.documentElement.dataset.theme;
      });
      assert.equal(theme, "light");
    }));

  test("copying the email address is announced to screen readers", () =>
    visit({}, async (page) => {
      const status = await page.evaluate(async () => {
        navigator.clipboard.writeText = async () => {};
        const button = [...document.querySelectorAll("button")].find((b) => b.textContent.includes("@"));
        button.click();
        await new Promise((resolve) => setTimeout(resolve, 200));
        return document.querySelector('#contact [role="status"]')?.textContent;
      });
      assert.match(status ?? "", /copied/i);
    }));
});
