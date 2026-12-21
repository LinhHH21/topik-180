// Usage: node scripts/performance.mjs [baseURL] [--slow] [--repeat=2]
import { chromium } from "@playwright/test";

const args = process.argv.slice(2);
const host = new URL(args.find(arg => !arg.startsWith("--")) ?? "http://127.0.0.1:3000");
const slow = args.includes("--slow");
const repeats = Number(args.find(arg => arg.startsWith("--repeat="))?.split("=")[1] ?? 1);
const browser = await chromium.launch();
try {
  for (let run = 1; run <= repeats; run++) {
    for (const route of ["/day/1", "/dictionary", "/roadmap", "/review", "/"]) {
      const page = await browser.newPage({
        viewport: { width: 390, height: 844 },
        serviceWorkers: "block",
      });
      try {
        const session = await page.context().newCDPSession(page);
        await session.send("Emulation.setCPUThrottlingRate", { rate: 4 });
        if (slow) {
          await session.send("Network.enable");
          await session.send("Network.emulateNetworkConditions", {
            offline: false, latency: 150, downloadThroughput: 200000, uploadThroughput: 93750,
          });
        }
        await page.addInitScript(() => {
          performance.setResourceTimingBufferSize(1500);
          window.sample = { lcp: 0, blockingMs: 0, keys: [] };
          for (const type of ["largest-contentful-paint", "longtask", "event"]) {
            new PerformanceObserver(list => {
              for (const e of list.getEntries()) {
                if (type === "largest-contentful-paint") window.sample.lcp = Math.round(e.startTime);
                if (type === "longtask") window.sample.blockingMs += Math.max(0, Math.round(e.duration) - 50);
                if (type === "event" && e.name === "keydown") window.sample.keys.push(e.duration);
              }
            }).observe({ type, buffered: true, durationThreshold: 16 });
          }
        });
        const response = await page.goto(new URL(route, host).href, { waitUntil: "domcontentloaded" });
        if (!response.ok()) throw Error(route + " HTTP " + response.status());
        await page.locator("main h1").first().waitFor();
        await page.waitForFunction(() => !!localStorage.topik180_state_v1);
        if (route === "/dictionary") await page.getByText("Trang sau").waitFor();
        if (route === "/day/1") await page.getByText(/Thẻ 1 \/ 8/).waitFor();
        const readyMs = await page.evaluate(() => Math.round(performance.now()));
        await page.waitForTimeout(2100);
        const data = await page.evaluate(() => {
          const nav = performance.getEntriesByType("navigation")[0];
          const resources = performance.getEntriesByType("resource");
          const size = items => Math.round(items.reduce((n, entry) => n + entry.encodedBodySize, 0) / 1024);
          return {
            ttfb: Math.round(nav.responseStart),
            fcp: Math.round(performance.getEntriesByName("first-contentful-paint")[0]?.startTime),
            lcp: window.sample.lcp,
            blockingMs: window.sample.blockingMs,
            jsKiB: size(resources.filter(entry => new URL(entry.name).pathname.endsWith(".js"))),
            measuredKiB: size([nav, ...resources]),
            nodes: document.querySelectorAll("*").length,
            slowest: resources.sort((a, b) => b.duration - a.duration).slice(0, 4)
              .map(entry => [new URL(entry.name).pathname, Math.round(entry.startTime), Math.round(entry.duration)]),
          };
        });
        if (route === "/dictionary") {
          await page.getByPlaceholder(/Nhập tiếng Hàn/).pressSequentially("han", { delay: 400 });
          await page.waitForTimeout(500);
          data.keyMs = await page.evaluate(() => window.sample.keys);
        }
        console.log(JSON.stringify({ run, route, slow, readyMs, cache: response.headers()["x-vercel-cache"], ...data }));
      } finally {
        await page.close();
      }
    }
  }
} finally {
  await browser.close();
}
