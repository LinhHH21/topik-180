import { expect, test, type Page } from "@playwright/test";
import { getLessonByDay, getWeeklyReviewQuestions } from "../src/data/curriculum";
import { GRAMMAR_BANK } from "../src/data/grammar-bank";
import { MOCK_EXAMS } from "../src/data/mock-exams";
import type { LocalStoreState } from "../src/types/curriculum";

const snapshot = (page: Page): Promise<LocalStoreState> =>
  page.evaluate(() => JSON.parse(localStorage.topik180_state_v1));

test.beforeEach(async ({ context }) => {
  await context.route("https://**", (route) => route.abort());
  await context.route("**/api/tts?**", (route) => route.abort());
});

async function visit(page: Page, url: string) {
  await page.goto(url);
  await page.waitForFunction(() => localStorage.getItem("topik180_state_v1") !== null);
}

test("two tabs preserve reviewed cards and the personal daily goal", async ({ page, context }) => {
  await visit(page, "/day/1");
  const other = await context.newPage();
  await visit(other, "/settings");
  await page.bringToFront();
  await page.keyboard.press("Space");
  await page.keyboard.press("3");
  await expect.poll(async () => Object.keys((await snapshot(page)).srs)).toHaveLength(1);
  await other.bringToFront();
  await other.getByRole("slider").press("Home");
  await other.getByRole("button", { name: "Lưu thay đổi" }).click();
  await expect.poll(async () => (await snapshot(other)).settings.dailyNewVocab).toBe(8);
  await visit(page, "/");
  await expect(page.getByText("Từ mới hôm nay 1/8")).toBeVisible();
  await expect(page.getByText(/Đã học tổng 1 từ/)).toBeVisible();
});

test("each grammar pattern has at least two distinct cloze contexts", () => {
  for (const item of GRAMMAR_BANK) {
    const examples = item.examples.filter(e => e.highlight && e.ko.includes(e.highlight));
    expect(new Set(examples.map(e => e.ko)).size, item.id).toBeGreaterThanOrEqual(2);
  }
});

test("a grammar hint and typed response survive a quiz reload", async ({ page }) => {
  await visit(page, "/day/1?tab=quiz");
  const q = getLessonByDay(1).dailyQuiz.find(q => q.grammarId && /_{2,}|\(\s*\)/.test(q.prompt))!;
  const box = page.locator("div.rounded-2xl").filter({ has: page.getByText(q.prompt, { exact: true }) }).last();
  await expect(box.getByRole("button", { name: q.answer, exact: true })).toHaveCount(0);
  await box.getByRole("textbox").fill(q.answer);
  await box.getByRole("button", { name: "Gợi ý" }).click();
  await page.reload();
  await expect(box.getByRole("textbox")).toHaveValue(q.answer);
  await expect(box.getByRole("button", { name: q.grammarHint, exact: true })).toBeDisabled();
});

test("grammar review rotates contexts and counts unaided recall after seven days", async ({ page }) => {
  await visit(page, "/review");
  const item = getLessonByDay(1).grammar[0];
  const key = "grammar:" + item.baseId;
  await page.evaluate(key => {
    const state = JSON.parse(localStorage.topik180_state_v1);
    const past = new Date(Date.now() - 8 * 86400000).toISOString();
    state.srs[key] = { vocabId: key, state: 2, reps: 2, lapses: 0, stability: 2, difficulty: 4,
      elapsedDays: 2, scheduledDays: 7, dueAt: past, lastReviewAt: past,
      grammarReview: { example: 0, delayed: 0, recalled: 0 } };
    localStorage.topik180_state_v1 = JSON.stringify(state);
  }, key);
  await page.reload();
  const example = item.examples.filter(e => e.highlight && e.ko.includes(e.highlight))[1];
  await expect(page.getByText(example.vi, {exact:true})).toBeVisible();
  await page.getByLabel("Điền ngữ pháp").fill(example.highlight!);
  await page.getByRole("button", {name: "Kiểm tra", exact:true}).click();
  await expect(page.getByText(/Tự trả lời đúng/)).toBeVisible();
  await expect(page.getByText(/ít nhất 7 ngày: 1\/1 lượt/)).toBeVisible();
});

async function answerQuiz(page: Page, day: number, correctCount: number) {
  const lesson = getLessonByDay(day);
  const pool = new Map([...lesson.dailyQuiz, ...lesson.vocabQuiz].map(q => [q.id, q]));
  const draft = await page.evaluate(day => JSON.parse(sessionStorage.getItem("topik180_quiz_v1_" + day) ?? "null"), day);
  const questions = draft ? (JSON.parse(draft.signature) as [string][]).map(([id]) => pool.get(id)!) : lesson.dailyQuiz;
  const groups = page.locator("div.rounded-2xl").filter({ has: page.locator("span.uppercase", { hasText: /^Câu / }) });
  for (const [i, q] of questions.entries()) {
    const choice = i < correctCount ? q.answer : q.options!.find((opt) => opt !== q.answer)!;
    const input = groups.nth(i).getByRole("textbox");
    if (await input.count()) { await input.fill(choice); continue; }
    await groups.nth(i).getByRole("button", { name: choice, exact: true }).click();
  }
  await page.getByRole("button", { name: /Nộp bài kiểm tra/ }).click();
  const result = page.getByRole("region", { name: "Kết quả kiểm tra" });
  await expect(result).toBeInViewport();
  await expect(result).toBeFocused();
}

test("preview never skips days, retry resets the timer and 80% opens day 2", async ({ page }) => {
  const start = new Date("2026-01-01T03:00:00Z");
  await page.clock.setFixedTime(start);
  await visit(page, "/day/60");
  await page.getByRole("button", { name: "Quiz ngày" }).click();
  await expect(page).toHaveURL(/tab=quiz/);
  await page.reload();
  await answerQuiz(page, 60, 10);
  await expect(page.getByText(/lượt luyện tập/)).toBeVisible();
  await expect.poll(async () => (await snapshot(page)).attempts.length).toBe(1);
  const preview = await snapshot(page);
  expect(preview.settings.currentDay).toBe(1);
  expect(preview.settings.streakCount).toBe(1);
  expect(preview.progress[60]?.completedAt).toBeUndefined();

  await visit(page, "/day/1?tab=quiz");
  await page.clock.setFixedTime(new Date(start.getTime() + 120_000));
  await answerQuiz(page, 1, 7);
  await expect(page.getByText(/Chưa đạt mốc/)).toBeVisible();
  await page.getByRole("button", { name: "Làm lại" }).click();
  const first = page.locator("div.grid:has(> button.korean-text)").first();
  await first.locator("button").first().click();
  const beforeReload = await first.innerText();
  await page.reload();
  await expect(page.getByText(/Đã chọn 1 \//)).toBeVisible();
  expect(await first.innerText()).toBe(beforeReload);
  await answerQuiz(page, 1, 8);
  await expect.poll(async () => (await snapshot(page)).settings.currentDay).toBe(2);
  const saved = await snapshot(page);
  expect(saved.settings.streakCount).toBe(1);
  expect(saved.attempts[0].durationSec).toBe(1);
  expect(saved.progress[1].quizScore).toBe(80);
});

test("day 180 finishes the roadmap without unlocking itself", async ({ page }) => {
  await visit(page, "/");
  await page.evaluate(() => {
    const state = JSON.parse(localStorage.topik180_state_v1);
    state.settings.currentDay = 180;
    localStorage.topik180_state_v1 = JSON.stringify(state);
  });
  await visit(page, "/day/180?tab=quiz");
  await answerQuiz(page, 180, getLessonByDay(180).dailyQuiz.length);
  await expect(page.getByText(/Chúc mừng bạn đã hoàn thành lộ trình/)).toBeVisible();
  await expect.poll(async () => (await snapshot(page)).progress[180]?.completedAt).toBeTruthy();
  expect((await snapshot(page)).settings.currentDay).toBe(180);
});

test("empty and incorrect dictation do not pass, two skills do not count as four", async ({ page }) => {
  await visit(page, "/day/1?tab=listening");
  const check = page.getByRole("button", { name: "Kiểm tra", exact: true }).first();
  const field = page.getByPlaceholder(/Gõ tiếng Hàn/).first();
  await expect(check).toBeDisabled();
  await field.fill("zzz");
  await check.click();
  await expect(page.getByText(/Độ chính xác: 0%/)).toBeVisible();
  expect((await snapshot(page)).progress[1]?.listeningDone).toBeFalsy();
  await field.fill(getLessonByDay(1).listening.dictationSentences[0].ko);
  await check.click();
  await expect.poll(async () => (await snapshot(page)).progress[1]?.listeningDone).toBe(true);
  await page.getByRole("button", { name: "Đọc (읽기)" }).click();
  const section = page.getByText(/Kiểm tra đọc hiểu nhanh/).locator("..");
  for (const q of getLessonByDay(1).reading.questions) {
    await section.getByRole("button", { name: q.answer, exact: true }).first().click();
  }
  await expect.poll(async () => (await snapshot(page)).progress[1]?.readingDone).toBe(true);
  await visit(page, "/");
  await expect(page.getByText(/0\/4 hạng mục/)).toBeVisible();
});

test("all weekly reviews cover four skills and day 7 renders 18 questions", async ({ page }) => {
  for (let day = 7; day <= 180; day += 7) {
    const questions = getWeeklyReviewQuestions(day);
    expect(new Set(questions.map((q) => q.id)).size).toBe(18);
    expect(new Set(questions.map((q) => q.skill))).toEqual(new Set(["vocab", "grammar", "listening", "reading"]));
  }
  await visit(page, "/day/7?tab=quiz");
  await expect(page.getByText(/Đã chọn 0 \/ 18 câu/)).toBeVisible();
});

test("draft survives reload, confirmation can be cancelled and expiry submits once", async ({ page }) => {
  await visit(page, "/mock-exams");
  await page.getByRole("button", { name: "Bắt đầu thi thử" }).nth(1).click();
  const question = page.locator('[id^="q-"]').first();
  await question.getByTitle("Đánh dấu câu phân vân").click();
  await question.locator("button.korean-text").first().click();
  await expect(page.getByText("Đã trả lời 1/8 câu")).toBeVisible();
  const deadline = await page.evaluate(() => JSON.parse(sessionStorage.topik180_exam_v1).deadline);
  await page.reload();
  await expect(page.getByText("Đã trả lời 1/8 câu")).toBeVisible();
  await expect(question.getByTitle("Đánh dấu câu phân vân")).toHaveClass(/amber/);
  expect(await page.evaluate(() => JSON.parse(sessionStorage.topik180_exam_v1).deadline)).toBe(deadline);
  page.once("dialog", (dialog) => dialog.dismiss());
  await page.getByRole("button", { name: "Nộp bài thi" }).click();
  await expect(page.getByText("Đã trả lời 1/8 câu")).toBeVisible();
  await page.clock.setFixedTime(new Date(deadline + 1000));
  await expect(page.getByText("Kết quả mô phỏng phòng thi")).toBeVisible();
  await expect.poll(async () => (await snapshot(page)).attempts.length).toBe(1);
  expect((await snapshot(page)).attempts[0].durationSec).toBe(45 * 60);
  expect(await page.evaluate(() => sessionStorage.getItem("topik180_exam_v1"))).toBeNull();
});

for (const exam of MOCK_EXAMS.filter(e => e.examType === "TOPIK_II")) {
  test(exam.id + " scores listening and reading out of 200", async ({ page }) => {
    await visit(page, "/mock-exams");
    await page.locator("#" + exam.id).getByRole("button").click();
    for (const q of exam.questions) {
      await page.locator('[id="q-' + q.id + '"] button.korean-text').filter({ hasText: q.answer }).first().click();
    }
    await page.getByRole("button", { name: "Nộp bài thi" }).click();
    await expect(page.getByText(/200 \/ 200 điểm/)).toBeVisible();
    await expect(page.getByText("100/100", { exact: true })).toHaveCount(2);
    await page.getByRole("button", { name: "Chọn đề khác" }).click();
  });
}

test("backup rejects invalid data and restores an exported snapshot after confirmation", async ({ page }) => {
  await visit(page, "/day/1?tab=listening");
  const seoul = page.getByRole("region", { name: "Luyện nghe Seoul 1A" });
  await seoul.getByLabel("Chọn track Seoul 1A").selectOption("17");
  await seoul.getByRole("button", { name: /Tiếng Anh/ }).click();
  await expect.poll(async () => (await snapshot(page)).seoulCorrect).toEqual([17]);
  await visit(page, "/day/1");
  await page.keyboard.press("Space");
  await page.keyboard.press("3");
  await expect.poll(async () => Object.keys((await snapshot(page)).srs)).toHaveLength(1);
  await visit(page, "/day/1?tab=quiz");
  await answerQuiz(page, 1, 8);
  await expect.poll(async () => (await snapshot(page)).settings.currentDay).toBe(2);
  await visit(page, "/settings");
  const before = await snapshot(page);
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Xuất JSON" }).click();
  const path = await (await download).path();
  const input = page.getByLabel("Nhập JSON");
  await input.setInputFiles({ name: "bad.json", mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify({ ...before, settings: { ...before.settings, currentDay: 181 } })) });
  await expect(page.getByText(/Tệp sao lưu không hợp lệ/)).toBeVisible();
  expect(await snapshot(page)).toEqual(before);
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Đặt lại tiến độ" }).click();
  await expect.poll(async () => (await snapshot(page)).settings.currentDay).toBe(1);
  // File.text() resolves after setInputFiles, so wait for dismissal before importing again.
  const dismissed = page.waitForEvent("dialog").then((dialog) => dialog.dismiss());
  await input.setInputFiles(path);
  await dismissed;
  expect((await snapshot(page)).settings.currentDay).toBe(1);
  const accepted = page.waitForEvent("dialog").then((dialog) => dialog.accept());
  await input.setInputFiles(path);
  await accepted;
  await expect(page.getByText(/Đã khôi phục tiến độ/)).toBeVisible();
  await page.reload();
  // A restore is a reset point for cloud sync, so it records when it happened.
  const { resetAt, ...restored } = await snapshot(page);
  expect(resetAt).toEqual(expect.any(Number));
  expect(restored).toEqual(before);
});

test("header controls fit narrow mobile screens", async ({ page }) => {
  await visit(page, "/day/1");
  await page.evaluate(() => {
    const state = JSON.parse(localStorage.topik180_state_v1);
    state.settings.streakCount = 180;
    localStorage.topik180_state_v1 = JSON.stringify(state);
  });
  await page.reload();
  for (const width of [320, 360, 375, 390, 420]) {
    await page.setViewportSize({ width, height: 800 });
    const link = page.locator("header").getByRole("link", { name: "Cài đặt" });
    await expect(link).toBeVisible();
    expect(await link.evaluate((el) => el.getBoundingClientRect().right)).toBeLessThanOrEqual(width);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  }
});
