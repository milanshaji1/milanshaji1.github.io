/* Draws scripts/og-card.html as public/og.png, the 1200x630 card that LinkedIn,
 * X and Slack show for a link to the site. */
import { mkdirSync, writeFileSync } from "node:fs";
import { openBrowser } from "./chrome.mjs";

const card = new URL("og-card.html", import.meta.url);
const out = new URL("../public/og.png", import.meta.url);
const size = { width: 1200, height: 630 };

const browser = await openBrowser();
try {
  const page = await browser.newPage();
  await page.send("Emulation.setDeviceMetricsOverride", { ...size, deviceScaleFactor: 1, mobile: false });
  await page.send("Page.navigate", { url: card.href });
  const problems = await page.evaluate(async () => {
    while (document.readyState !== "complete") await new Promise((resolve) => setTimeout(resolve, 20));
    await document.fonts.ready;
    const missing = [...document.fonts].filter((font) => font.status !== "loaded");
    const { scrollWidth, scrollHeight } = document.body;
    return [
      ...missing.map((font) => `the font ${font.family} did not load`),
      ...(scrollWidth > innerWidth || scrollHeight > innerHeight ? ["the text runs off the card"] : []),
    ];
  });
  if (problems.length) throw new Error(`The share card is wrong: ${problems.join(", ")}.`);
  const { data } = await page.send("Page.captureScreenshot", { format: "png" });
  mkdirSync(new URL(".", out), { recursive: true });
  writeFileSync(out, Buffer.from(data, "base64"));
  console.log("[og] Built public/og.png");
} finally {
  await browser.close();
}
