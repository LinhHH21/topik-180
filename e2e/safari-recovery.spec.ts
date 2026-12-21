import { expect, test } from "@playwright/test";
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import type { AddressInfo } from "node:net";

test.use({ serviceWorkers: "allow" });

test("a dropped connection always returns HTML, including on Safari with an empty cache", async ({ page }) => {
  // WebKit's simulated offline mode can block navigation before the service worker sees it.
  // Drop the connection at the server instead, just as a real network interruption would.
  const worker = readFileSync("public/sw.js");
  let disconnected = false;
  const server = createServer((req, res) => {
    if (req.url === "/sw.js") {
      res.writeHead(200, { "Content-Type": "application/javascript" });
      return res.end(worker);
    }
    if (disconnected) return req.socket.destroy();
    res.writeHead(200, { "Content-Type": "text/html" });
    res.end("<h1>Online</h1>");
  });
  await new Promise<void>(resolve => server.listen(0, "127.0.0.1", resolve));
  const origin = "http://127.0.0.1:" + (server.address() as AddressInfo).port;
  try {
    await page.goto(origin + "/start");
    await page.evaluate(async () => {
      await navigator.serviceWorker.register("/sw.js");
      await navigator.serviceWorker.ready;
    });
    await page.waitForFunction(() => !!navigator.serviceWorker.controller);
    disconnected = true;
    for (const path of ["/", "/dictionary", "/day/171?tab=reading"]) {
      const response = await page.goto(origin + path);
      expect(response?.status()).toBe(503);
      await expect(page.getByRole("button", { name: "Thử lại" })).toBeVisible();
    }
    disconnected = false;
    await page.getByRole("button", { name: "Thử lại" }).click();
    await expect(page.getByRole("heading", { name: "Online" })).toBeVisible();
    await expect(page).toHaveURL(origin + "/day/171?tab=reading");
  } finally {
    server.closeAllConnections();
    server.close();
  }
});
