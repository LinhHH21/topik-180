import { test, expect, type Page } from "@playwright/test";

test.beforeEach(async ({ context }) => {
  await context.route("https://**", (r) => r.abort());
  await context.route("**/api/tts?**", (r) => r.abort());
});

const state = (page: Page) => page.evaluate(() => JSON.parse(localStorage.topik180_state_v1));

for (const text of ["abcdeabcdeabcde", "조사 결과 증가 원인 전망이다. ".repeat(12), "가가가가"]) {
  test("invalid writing cannot complete the day: " + text.slice(0, 10), async ({ page, request }) => {
    await page.goto("/day/1?tab=writing");
    await page.locator("textarea:visible").fill(text);
    await page.getByRole("button", { name: "Kiểm tra bài viết" }).click();
    await expect(page.locator("main").getByRole("alert")).toBeVisible();
    const s = await state(page);
    expect(s.progress[1]?.writingDone).toBeFalsy();
    expect(s.writingHistory).toHaveLength(0);
    const response = await request.post("/api/ai/grade-writing", {
      data: { questionNumber: 53, userText: text, maxScore: 30, referenceKo: "" },
    });
    expect(response.status()).toBe(400);
  });
}

const feedback = {
  estimatedScore: 7,
  maxScore: 10,
  levelAssessment: "Khá",
  corrections: [],
  improvedVersionKo: "저는 학생이에요.",
  overallFeedbackVi: "Nhận xét bản đầu",
  gradedBy: "gemini",
};
test("edits and clearing invalidate displayed feedback", async ({ page }) => {
  await page.route("**/api/ai/grade-writing", (r) => r.fulfill({ json: feedback }));
  await page.goto("/day/1?tab=writing");
  const input = page.locator("textarea:visible");
  for (const clear of [false, true]) {
    await input.fill("저는 학생이에요.");
    await page.getByRole("button", { name: "Kiểm tra bài viết" }).click();
    await expect(page.getByText(feedback.overallFeedbackVi)).toBeVisible();
    if (clear) await page.getByText("Xóa nhập lại").click();
    else await input.fill("저는 선생님이에요.");
    await expect(page.getByText(feedback.overallFeedbackVi)).toHaveCount(0);
  }
});

test("late feedback for an edited draft is discarded", async ({ page }) => {
  let release!: () => void;
  const wait = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route("**/api/ai/grade-writing", async (r) => {
    await wait;
    await r.fulfill({ json: feedback });
  });
  await page.goto("/day/1?tab=writing");
  const input = page.locator("textarea:visible");
  await input.fill("저는 학생이에요.");
  const send = page.getByRole("button", { name: "Kiểm tra bài viết" });
  await send.click();
  await expect(page.getByText(/Đang chấm bài/)).toBeVisible();
  await input.fill("수정했습니다.");
  release();
  await expect(send).toBeEnabled();
  await expect(page.getByText(feedback.overallFeedbackVi)).toHaveCount(0);
  expect((await state(page)).writingHistory).toHaveLength(0);
});

test("dictionary preserves different meanings and prevents duplicate SRS cards", async ({ page }) => {
  await page.goto("/dictionary");
  for (const meaning of ["tuyết", "mắt", " TUYẾT "]) {
    await page.getByText("Thêm từ của riêng tôi", { exact: true }).click();
    await page.getByPlaceholder(/설레다/).fill("눈");
    await page.getByPlaceholder(/Hồi hộp/).fill(meaning);
    await page.getByText(/Lưu từ &/).click();
    if (meaning.startsWith(" ")) await expect(page.getByText(/cùng nghĩa đã có/)).toBeVisible();
    else await expect(page.getByText(/Lưu từ &/)).toHaveCount(0);
  }
  expect((await state(page)).customVocab).toHaveLength(2);
  expect(Object.keys((await state(page)).srs)).toHaveLength(2);
  await page.getByRole("button", { name: "Xóa 눈" }).first().click();
  await expect.poll(async () => Object.keys((await state(page)).srs)).toHaveLength(1);
});

test("due SRS card appears without navigation", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-12-21T10:00Z") });
  await page.goto("/day/1");
  await expect(page.getByText(/Thẻ 1 \/ 8/)).toBeVisible();
  await page.keyboard.press("Space");
  await page.keyboard.press("1");
  await expect.poll(async () => Object.keys((await state(page)).srs)).toHaveLength(1);
  await page.goto("/review");
  const empty = page.getByRole("heading", { name: /Hiện chưa có thẻ/ });
  await expect(empty).toHaveCount(1);
  await expect(empty).toBeVisible();
  await page.clock.fastForward(121000);
  await expect(page.getByText(/Hàng đợi ôn tập SRS hôm nay/)).toBeVisible();
});

for (const day of [1, 7]) {
  test("draft survives reload and stays isolated on day " + day, async ({ page }) => {
    const path = "/day/" + day + "?tab=quiz";
    await page.goto(path);
    const choices = page.locator("div.grid:has(> button.korean-text)");
    await choices.first().locator("button").first().click();
    await expect(page.getByText(/Đã chọn 1 \//)).toBeVisible();
    await page.reload();
    await expect(page.getByText(/Đã chọn 1 \//)).toBeVisible();
    await page.goto("/day/2?tab=quiz");
    await expect(page.getByText(/Đã chọn 0 \//)).toBeVisible();
    await page.goto(path);
    await expect(page.getByText(/Đã chọn 1 \//)).toBeVisible();
    for (const input of await page.getByLabel("Điền phần còn thiếu").all()) await input.fill("에서");
    for (const row of await choices.all()) await row.locator("button").first().click();
    await page.getByRole("button", { name: /Nộp bài kiểm tra/ }).click();
    await expect(page.getByRole("region", { name: "Kết quả kiểm tra" })).toBeVisible();
    await page.reload();
    await expect(page.getByText(/Đã chọn 0 \//)).toBeVisible();
  });
}

for (const path of [
  "/",
  "/placement",
  "/analytics",
  "/settings",
  "/review",
  "/dictionary",
  "/roadmap",
  "/hangul",
  "/mock-exams",
  "/mistakes",
  "/writing",
  "/day/18?tab=reading",
  "/day/1?tab=listening",
  "/day/1?tab=writing",
  "/day/1?tab=speaking",
  "/day/1?tab=grammar",
  "/day/1?tab=quiz",
]) {
  test("mobile hydration and width " + path, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await page.waitForFunction(() => !!localStorage.topik180_state_v1);
    await expect(page.locator("main h1").first()).toBeVisible();
    await page.evaluate(
      () =>
        new Promise<void>((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
        ),
    );
    // Desktop browser engines may reserve part of the viewport for the scrollbar.
    const { content, available } = await page.evaluate(() => ({
      content: document.documentElement.scrollWidth,
      available: document.documentElement.clientWidth,
    }));
    expect(content).toBeLessThanOrEqual(available);
    expect(errors).toEqual([]);
  });
}
