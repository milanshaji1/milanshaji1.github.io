/* Headless Chrome for the scripts in this folder, with no browser library.
 *
 * findChrome() locates the binary. openBrowser() starts it and talks to it
 * over the DevTools protocol, using the WebSocket built into Node 22+.
 */
import { execFileSync, spawn } from "node:child_process";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const CANDIDATES = [
  process.env.CHROME_PATH,
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "google-chrome-stable",
  "google-chrome",
  "chromium-browser",
  "chromium",
].filter(Boolean);

export function findChrome() {
  for (const candidate of CANDIDATES) {
    if (candidate.includes("/")) {
      if (existsSync(candidate)) return candidate;
      continue;
    }
    try {
      return execFileSync("which", [candidate], { encoding: "utf8", stdio: "pipe" }).trim();
    } catch {
      /* not on the PATH: try the next name */
    }
  }
  throw new Error("No Chrome or Chromium found. Install one, or set CHROME_PATH to its binary.");
}

export async function openBrowser() {
  const profile = mkdtempSync(join(tmpdir(), "site-check-"));
  const chrome = spawn(
    findChrome(),
    [
      "--headless=new",
      "--remote-debugging-port=0",
      `--user-data-dir=${profile}`,
      "--no-first-run",
      "--no-default-browser-check",
      "--disable-extensions",
      "--disable-background-networking",
      /* Otherwise a page covered by another page's window counts as hidden: its
         pictures and clips never load, and the opening never lifts. */
      "--disable-backgrounding-occluded-windows",
      "--disable-renderer-backgrounding",
      /* GitHub's runners can refuse Chrome's sandbox, and only ever open this site. */
      ...(process.env.CI ? ["--no-sandbox"] : []),
      "about:blank",
    ],
    { stdio: ["ignore", "ignore", "pipe"] }
  );
  const closed = new Promise((resolve) => chrome.once("exit", resolve));

  const address = await new Promise((resolve, reject) => {
    let log = "";
    chrome.stderr.on("data", (chunk) => {
      log += chunk;
      const ready = /DevTools listening on (ws:\S+)/.exec(log);
      if (ready) resolve(ready[1]);
    });
    chrome.once("error", reject);
    closed.then(() => reject(new Error(`Chrome closed before it was ready:\n${log}`)));
  });

  const socket = new WebSocket(address);
  await new Promise((resolve, reject) => {
    socket.onopen = resolve;
    socket.onerror = () => reject(new Error("Could not connect to Chrome"));
  });

  const waiting = new Map();
  let lastId = 0;
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data);
    const call = waiting.get(message.id);
    if (!call) return;
    waiting.delete(message.id);
    if (message.error) call.reject(new Error(message.error.message));
    else call.resolve(message.result);
  };
  const send = (method, params = {}, sessionId) =>
    new Promise((resolve, reject) => {
      waiting.set(++lastId, { resolve, reject });
      socket.send(JSON.stringify({ id: lastId, method, params, sessionId }));
    });

  return {
    /* Each page gets its own storage, so one check cannot affect another. */
    async newPage() {
      const { browserContextId } = await send("Target.createBrowserContext");
      const { targetId } = await send("Target.createTarget", { url: "about:blank", browserContextId });
      const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
      const command = (method, params) => send(method, params, sessionId);
      await command("Page.enable");
      return {
        send: command,
        async evaluate(work, ...args) {
          const { result, exceptionDetails } = await command("Runtime.evaluate", {
            expression: `(${work})(...${JSON.stringify(args)})`,
            awaitPromise: true,
            returnByValue: true,
            userGesture: true,
          });
          if (exceptionDetails) {
            throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
          }
          return result.value;
        },
        close: () => send("Target.disposeBrowserContext", { browserContextId }),
      };
    },
    async close() {
      socket.close();
      chrome.kill();
      await closed;
      /* Chrome's helper processes can hold this open, which keeps Node running. */
      chrome.stderr.destroy();
      rmSync(profile, { recursive: true, force: true, maxRetries: 5 });
    },
  };
}
