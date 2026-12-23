import { expect, test } from "@playwright/test";
test.use({ serviceWorkers: "allow" });

test("downloaded day and Seoul recording survive offline navigation", async ({ page, context }) => {
  await context.route("https://**", (route) => route.abort());
  await context.route("**/api/tts?**", (route) => route.abort());
  await page.goto("/day/1?tab=listening");
  const region = page.getByRole("region", { name: "Luyện nghe Seoul 1A" });
  await region.getByText("Từ vựng và ngữ pháp theo chương").click();
  await expect(region.getByText(/이에요 sau phụ âm/)).toBeVisible();
  await region.getByRole("button", { name: "Tải bài và audio đang chọn" }).click();
  await expect(region.getByText(/Đã lưu ngoại tuyến/)).toBeVisible({ timeout: 20000 });
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await context.setOffline(true);
  await page.goto("/day/1?tab=listening");
  await expect(region.getByText(/Đã lưu ngoại tuyến/)).toBeVisible();
  const range = await page.evaluate(async () => {
    const response = await fetch("/audio/seoul-1a/12.mp3", { headers: { Range: "bytes=100-119" } });
    return [response.status, (await response.arrayBuffer()).byteLength];
  });
  expect(range).toEqual([206, 20]);
  const audio = region.locator("audio");
  await audio.evaluate((el: HTMLAudioElement) => el.play());
  await expect.poll(() => audio.evaluate((el: HTMLAudioElement) => el.currentTime)).toBeGreaterThan(0);
  await page.goto("/day/172");
  await page.getByRole("link", { name: "Ngày 1", exact: true }).click();
  await expect(page.getByText(/Thẻ 1 \/ 8/)).toBeVisible();
  await page.goto("/day/1?tab=grammar");
  await expect(page.getByPlaceholder(/Hoặc tự gõ/).first()).toBeVisible();
  await page.getByText("So sánh ngữ pháp dễ nhầm").click();
  await expect(page.getByLabel("Cặp ngữ pháp")).toBeVisible();
  await page.getByRole("button", { name: "Từ vựng SRS" }).click();
  await page.getByRole("button", { name: /Tự gõ từ/ }).click();
  await expect(page.getByLabel("Gõ từ tiếng Hàn")).toBeVisible();
  await page.getByRole("button", { name: /Lật thẻ FSRS/ }).click();
  // Space on the focused tab button would activate it; flip from the page instead.
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  await page.keyboard.press("Space");
  await page.keyboard.press("3");
  await expect
    .poll(() => page.evaluate(() => Object.keys(JSON.parse(localStorage.topik180_state_v1).srs).length))
    .toBe(1);
});

test("offline cache misses provide a recovery page and retry without losing progress", async ({ page, context }) => {
  await context.route("https://**", route => route.abort());
  await page.goto("/settings", { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await page.evaluate(async () => {
    localStorage.setItem("offline-test", "saved");
    for (const key of await caches.keys()) await caches.delete(key);
  });
  await context.setOffline(true);
  for (const url of ["/", "/day/171?tab=reading", "/review"]) {
    const response = await page.goto(url, { waitUntil: "domcontentloaded" });
    expect(response?.status()).toBe(503);
    await expect(page.getByRole("heading", { name: "Chưa thể tải trang" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Thử lại" })).toBeVisible();
  }
  await context.setOffline(false);
  await page.getByRole("button", { name: "Thử lại" }).click();
  await expect(page.locator("main h1")).toContainText("Ôn tập");
  expect(await page.evaluate(() => localStorage.getItem("offline-test"))).toBe("saved");
});
