import { test, expect } from "@playwright/test";
import { getAllLessons } from "../src/data/curriculum";

test.beforeEach(async ({ context }) => {
  await context.route("https://**", route => route.abort());
  await context.route("**/api/tts?**", route => route.abort());
});

for (const [path, budget] of [
  ["/day/1", 350], ["/roadmap", 320], ["/review", 300], ["/dictionary", 350],
] as const) {
  test("JS and DOM budget " + path, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(path);
    await page.waitForFunction(() => !!localStorage.topik180_state_v1);
    if (path === "/day/1") await expect(page.getByText(/Thẻ 1 \/ 8/)).toBeVisible();
    if (path === "/dictionary") await expect(page.getByText("Trang sau")).toBeVisible();
    if (path === "/roadmap") await expect(page.locator('main a[href^="/day/"]')).toHaveCount(30);
    await page.waitForLoadState("networkidle");
    const metrics = await page.evaluate(() => ({
      nodes: document.querySelectorAll("*").length,
      js: (performance.getEntriesByType("resource") as PerformanceResourceTiming[])
        .filter(r => new URL(r.name).pathname.endsWith(".js"))
        .reduce((sum, r) => sum + r.encodedBodySize, 0) / 1024,
    }));
    expect(metrics.js).toBeGreaterThan(50);
    expect(metrics.js).toBeLessThan(budget);
    expect(metrics.nodes).toBeLessThan(1100);
  });
}

test("dictionary paging resets and search preserves Korean, Vietnamese and romanized matches", async ({ page }) => {
  await page.goto("/dictionary");
  const input = page.getByPlaceholder(/Nhập tiếng Hàn/);
  await page.getByText("Trang sau").click();
  await expect(page.getByText(/Trang 2 \//)).toBeVisible();
  for (const term of ["학생", "học sinh", "haksaeng", "hakssaeng", "hak-ssaeng"]) {
    await input.fill(term);
    await expect(page.getByRole("button", { name: "Nghe 학생", exact: true })).toBeVisible();
    await input.fill("zzzznotfound");
    await expect(page.getByText(/Tìm thấy 0 từ khớp/)).toBeVisible();
  }
  await input.fill("");
  await expect(page.getByText(/Trang 1 \//)).toBeVisible();
});

test("full study history opens month six and retrieves only due cards", async ({ page }) => {
  await page.goto("/");
  await page.waitForFunction(() => !!localStorage.topik180_state_v1);
  const ids = getAllLessons().map(l => l.vocab.map(v => v.id));
  await page.evaluate(days => {
    const state = JSON.parse(localStorage.topik180_state_v1);
    state.settings.currentDay = 180;
    days.forEach((words, i) => {
      const date = new Date(Date.now() - (180 - i) * 86400000).toISOString();
      state.studyDates[date.slice(0, 10)] = 1;
      state.progress[i + 1] = { dayNumber: i + 1, completedAt: date, quizScore: 100 };
      for (const id of words) state.srs[id] = {
        vocabId: id, state: 2, stability: 10, difficulty: 5, elapsedDays: 2,
        scheduledDays: 10, reps: 3, lapses: 0, dueAt: i === 179 ? date : "2099-01-01T00:00:00Z",
      };
    });
    localStorage.topik180_state_v1 = JSON.stringify(state);
  }, ids);
  await page.goto("/roadmap");
  await expect(page.locator('main a[href="/day/180"]')).toBeVisible();
  for (let month = 1; month <= 6; month++) {
    await page.getByRole("button", { name: "Tháng " + month, exact: true }).click();
    await expect(page.locator('main a[href="/day/' + month * 30 + '"]')).toBeVisible();
  }
  const request = page.waitForRequest("**/api/review");
  await page.goto("/review");
  expect((await request).postDataJSON()).toEqual({ ids: ids[179] });
  await expect(page.getByText(/Hàng đợi ôn tập SRS hôm nay/)).toBeVisible();
  await page.keyboard.press("Space");
  await page.keyboard.press("3");
  await expect.poll(() => page.evaluate(id =>
    JSON.parse(localStorage.topik180_state_v1).srs[id].reps, ids[179][0])).toBe(4);
});

test("performance reports require opt-in and exclude study data", async ({ page, request }) => {
  const payloads: object[] = [];
  await page.route("**/api/performance", async route => {
    payloads.push(route.request().postDataJSON());
    await route.fulfill({ status: 204 });
  });
  await page.goto("/settings");
  const consent = page.getByRole("checkbox", { name: /Chia sẻ chỉ số/ });
  await expect(consent).not.toBeChecked();
  expect(payloads).toHaveLength(0);
  await consent.check();
  await page.reload();
  await expect(consent).toBeChecked();
  await page.locator("main h1").click();
  await expect.poll(() => payloads.length).toBeGreaterThan(0);
  for (const value of payloads) expect(Object.keys(value).sort()).toEqual(["name", "value"]);
  const response = await request.post("/api/performance", { data: { name: "CLS", value: 0, text: "private" } });
  expect(response.status()).toBe(400);
});
