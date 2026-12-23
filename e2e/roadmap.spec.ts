import { expect, test, type Page } from "@playwright/test";
import { activeStreak, studyPlan, studyStreaks } from "../src/lib/study-plan";
import { MOCK_EXAMS } from "../src/data/mock-exams";
import type { LocalStoreState } from "../src/types/curriculum";

async function snapshot(page: Page): Promise<LocalStoreState> {
  return page.evaluate(() => JSON.parse(localStorage.topik180_state_v1));
}

test.beforeEach(async ({ context }) => {
  await context.route("https://**", (r) => r.abort());
  await context.route("**/api/tts?**", (r) => r.abort());
});

test("skipping ahead and repeating a card cannot complete a daily deck", async ({ page }) => {
  await page.goto("/day/1");
  const grade = async () => {
    // Space on a focused button activates that button, so grade from the page itself.
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
    await page.keyboard.press("Space");
    await page.keyboard.press("3");
  };
  await page.getByRole("button", { name: /^Hiệp 2/ }).click();
  for (let i = 0; i < 7; i++) await page.keyboard.press("ArrowRight");
  await grade();
  await expect(page.getByText("Đã chấm 1/16 thẻ", { exact: false })).toBeVisible();
  expect((await snapshot(page)).progress[1]?.vocabDone).toBeFalsy();
  await expect.poll(async () => (await snapshot(page)).positions?.[1]?.index).toBe(0);
  await page.reload();
  await expect(page.getByText(/Thẻ 1 \/ 8/)).toBeVisible();
  await expect(page.getByText(/• Hiệp 2/)).toBeVisible();
  await grade();
  await expect(page.getByText(/Thẻ 2 \/ 8/)).toBeVisible();
  await page.keyboard.press("ArrowLeft");
  await expect(page.getByText(/Thẻ 1 \/ 8/)).toBeVisible();
  await grade();
  // The unique count was already 2 before grading the same card again.
  await expect.poll(async () => (await snapshot(page)).srs["v-d001-9"]?.reps).toBe(2);
  await expect.poll(async () => (await snapshot(page)).positions?.[1]?.index).toBe(1);
  await expect(page.getByText(/Đã chấm 2\/16 thẻ/)).toBeVisible();
  await page.goto("/");
  await page.getByRole("link", { name: /Học tiếp/ }).click();
  await expect(page.getByText(/Thẻ 2 \/ 8/)).toBeVisible();
  await page.getByRole("button", { name: "Cả 16 từ" }).click();
  for (let i = 1; i <= 16; i++) {
    await expect(page.getByText(new RegExp("Thẻ " + i + " / 16"))).toBeVisible();
    await grade();
  }
  await expect.poll(async () => (await snapshot(page)).progress[1]?.vocabDone).toBe(true);
  await page.getByRole("button", { name: "Đọc (읽기)" }).click();
  await expect.poll(async () => (await snapshot(page)).positions?.[1]?.tab).toBe("reading");
  await page.goto("/");
  await expect(page.getByRole("link", { name: /Học tiếp/ })).toHaveAttribute("href", "/day/1?tab=reading");
});

test("calendar includes start and end, and streak expires after a missed day", () => {
  expect(studyPlan("2024-01-01", "2024-01-01", 0)).toMatchObject({ days: 180, deadline: "28/06/2024" });
  expect(studyPlan("2024-01-01", "2024-06-28", 179)?.days).toBe(1);
  expect(studyPlan("2024-01-01", "2024-06-29", 179)?.days).toBe(0);
  expect(studyPlan("2024-01-01", "2024-01-05", 1)?.guidance).toContain("Chậm 3 bài");
  expect(studyPlan("2024-01-01", "2024-01-05", 7)?.guidance).toContain("Sớm 2 bài");
  expect(activeStreak("2025-12-31", 8, "2026-01-01")).toBe(8);
  expect(activeStreak("2025-12-31", 8, "2026-01-02")).toBe(0);
});

test("streak follows the latest run of active dates and keeps the longest run", () => {
  expect(studyStreaks({}, "2026-01-05")).toEqual({ streakCount: 0, longestStreak: 0 });
  expect(studyStreaks({
    "2026-01-04": 6, "2025-12-31": 1, "2025-12-30": 2, "2026-01-01": 3,
    "2026-01-02": 0, "2026-01-03": 1, "2026-01-06": 1,
  }, "2026-01-05")).toEqual({ lastStudyDate: "2026-01-04", streakCount: 2, longestStreak: 3 });
});

test("seven active days through yesterday override a two-day quiz streak", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-01-07T17:01:00Z"));
  await page.goto("/analytics");
  await page.waitForFunction(() => localStorage.topik180_state_v1);
  await page.evaluate(() => {
    const s = JSON.parse(localStorage.topik180_state_v1);
    Object.assign(s.settings, { lastStudyDate: "2026-01-07", streakCount: 2, longestStreak: 2 });
    for (let day = 1; day <= 7; day++) s.studyDates["2026-01-0" + day] = 10;
    localStorage.topik180_state_v1 = JSON.stringify(s);
  });
  await page.reload();
  await expect(page.getByText(/Chuỗi ngày học hiện tại:/)).toHaveText(["Chuỗi ngày học hiện tại: 7 ngày"]);
  await expect(page.getByTitle(/: 10 hoạt động học$/)).toHaveCount(7);
  await expect(page.getByTitle("2026-01-08: 0 hoạt động học")).toBeVisible();
  await page.goto("/");
  await expect(page.getByText("Kỷ lục: 7 ngày")).toBeVisible();
  await page.goto("/day/1");
  await expect(page.getByText(/Thẻ 1 \/ 8/)).toBeVisible();
  for (let i = 1; i <= 2; i++) {
    await page.keyboard.press("Space");
    await page.keyboard.press("3");
    await expect.poll(async () => (await snapshot(page)).studyDates["2026-01-08"]).toBe(i);
  }
  expect((await snapshot(page)).settings).toMatchObject({
    streakCount: 8, longestStreak: 8, lastStudyDate: "2026-01-08", currentDay: 1,
  });
  await page.goto("/analytics");
  await expect(page.getByText(/Chuỗi ngày học hiện tại:/)).toHaveText(["Chuỗi ngày học hiện tại: 8 ngày"]);
});

test("dashboard uses Vietnam midnight and separates remaining lessons from days", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-01-04T17:01:00Z"));
  await page.goto("/");
  await page.waitForFunction(() => localStorage.topik180_state_v1);
  await page.evaluate(() => {
    const s = JSON.parse(localStorage.topik180_state_v1);
    Object.assign(s.settings, { startDate: "2026-01-01", lastStudyDate: "2026-01-03", streakCount: 5 });
    s.studyDates["2026-01-03"] = 5;
    localStorage.topik180_state_v1 = JSON.stringify(s);
  });
  await page.reload();
  await expect(page.getByText(/176 ngày · 180 bài còn lại/)).toBeVisible();
  await expect(page.getByText(/Chậm 4 bài/)).toBeVisible();
  await expect(page.getByText("0 ngày", { exact: true }).first()).toBeVisible();
});

test("recommendations link to weak skills, and writing quality affects readiness", async ({ page }) => {
  await page.goto("/analytics");
  await expect(page.getByText(/Chưa có bài viết đã chấm/)).toBeVisible();
  await page.goto("/mock-exams");
  await page.getByRole("button", { name: "Bắt đầu thi thử" }).first().click();
  const listening = MOCK_EXAMS[0].questions.filter(q => q.skill === "listening");
  for (const q of listening) {
    const wrong = q.options!.find(option => option !== q.answer)!;
    await page.locator("#q-" + q.id).locator("button.korean-text").nth(q.options!.indexOf(wrong)).click();
  }
  page.once("dialog", d => d.accept());
  await page.getByRole("button", { name: "Nộp bài thi" }).click();
  await expect.poll(async () => (await snapshot(page)).attempts.length).toBe(1);
  await page.goto("/analytics");
  await page.getByRole("link", { name: /Nghe .*Ôn 5 lỗi/ }).click();
  await expect(page).toHaveURL(/mistakes\?skill=listening/);
  await expect(page.locator("main").getByText("listening", { exact: true })).toHaveCount(5);
  for (const score of [2, 10]) {
    await page.evaluate((value) => {
      const s = JSON.parse(localStorage.topik180_state_v1);
      s.writingHistory = [
        { questionNumber: 51, result: { gradedBy: "gemini", maxScore: 10, estimatedScore: value } },
        { questionNumber: 0, result: { gradedBy: "gemini", maxScore: 10, estimatedScore: 10 } },
        { questionNumber: 53, result: { gradedBy: "rubric-local", maxScore: 30, estimatedScore: 30 } },
      ];
      localStorage.topik180_state_v1 = JSON.stringify(s);
    }, score);
    await page.goto("/analytics");
    const readiness = page.locator("main").getByText(/Mức sẵn sàng TOPIK 3/).locator("..");
    // Wait for the server placeholder to be replaced before asserting a single score.
    await expect(readiness).toHaveCount(1);
    await expect(readiness).toHaveText([score === 2 ? /TOPIK 3\s*3%/ : /TOPIK 3\s*15%/]);
  }
});

test("long papers have unique items, valid answers and 100 points per section", () => {
  for (const paper of MOCK_EXAMS.filter((e) => e.questions.length >= 70)) {
    const advanced = paper.examType === "TOPIK_II";
    expect(paper.durationMinutes).toBe(advanced ? 130 : 100);
    expect(new Set(paper.questions.map(q => q.id)).size).toBe(paper.questions.length);
    expect(new Set(paper.questions.map(q => [q.audioText, q.contextKo, q.prompt].join())).size).toBe(paper.questions.length);
    for (const skill of ["listening", "reading"]) {
      const section = paper.questions.filter(q => q.skill === skill);
      expect(section.length).toBe(advanced ? 50 : skill === "listening" ? 30 : 40);
      expect(section.reduce((sum, q) => sum + q.points!, 0)).toBe(100);
      for (const q of section) {
        expect(q.options).toHaveLength(4);
        expect(new Set(q.options).size).toBe(4);
        expect(q.options).toContain(q.answer);
        if (skill === "listening") expect(q.audioText).toBeTruthy();
      }
    }
  }
});

test("long paper keeps answers and links each error to the matching question", async ({ page }) => {
  await page.goto("/mock-exams");
  await page.locator("#long-papers").getByRole("button").click();
  await expect(page.getByText("Đã trả lời 0/70 câu")).toBeVisible();
  await page.locator('[id^="q-"] button.korean-text').first().click();
  await expect(page.getByText("Đã trả lời 1/70 câu")).toBeVisible();
  await page.reload();
  await expect(page.getByText("Đã trả lời 1/70 câu")).toBeVisible();
  page.once("dialog", d => d.accept());
  await page.getByRole("button", { name: "Nộp bài thi" }).click();
  await expect(page.getByText("Kết quả theo dạng bài")).toBeVisible();
  await page.getByRole("link", { name: "Câu 70", exact: true }).click();
  await expect(page).toHaveURL(/#q-topik-1-long-1-reading-40$/);
});
