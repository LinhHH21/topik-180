import { test, expect, type Page } from "@playwright/test";
import { getLessonByDay } from "../src/data/curriculum";
import { GRAMMAR_PAIRS } from "../src/data/grammar-pairs";
import { TOPIK2_WRITING_PROMPTS } from "../src/data/writing-prompts";
import { scenes } from "../src/lib/conversation";
import { backupSchema } from "../src/lib/backup";
import { checkDictation, dictationMistake } from "../src/lib/dictation";
import { readingChars, weeklySpeeds } from "../src/lib/reading-speed";
import { dueSpeaking, nextSpeakingRecord } from "../src/lib/speaking-review";
import { createInitialState, mergeStates } from "../src/lib/store-state";
import { explainSpelling, markSyllables, typedAnswerCorrect } from "../src/lib/typed-answer";
import { localRubricGrade } from "../src/lib/writing-check";
import { writingMistakes } from "../src/lib/writing-review";

const DAY = 86_400_000;
const snapshot = (page: Page) => page.evaluate(() => JSON.parse(localStorage.topik180_state_v1));

test.beforeEach(async ({ context }) => {
  await context.route("https://**", (route) => route.abort());
  await context.route("**/api/tts?**", (route) => route.abort());
});

/** Replaces the browser's recognizer; the page reads window.__heard when it is stopped. */
async function fakeSpeech(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as Record<string, unknown>;
    class FakeRecognition {
      onresult?: (e: unknown) => void;
      onend?: () => void;
      start() {}
      abort() { this.onend?.(); }
      stop() {
        this.onresult?.({ results: [Object.assign([{ transcript: w.__heard }], { isFinal: true })] });
        this.onend?.();
      }
    }
    w.SpeechRecognition = w.webkitSpeechRecognition = FakeRecognition;
    Object.defineProperty(navigator, "mediaDevices", {
      value: { getUserMedia: async () => ({ getTracks: () => [] }) },
    });
  });
}
const hear = (page: Page, text: string) => page.evaluate((value) => { (window as unknown as { __heard: string }).__heard = value; }, text);

test("typed answers, dictation notes and speaking schedule follow their rules", () => {
  expect(typedAnswerCorrect(" 안녕 하세요. ", "안녕하세요")).toBe(true);
  expect(typedAnswerCorrect("쓰다", "쓰다(맛)")).toBe(true);
  expect(typedAnswerCorrect("", "가")).toBe(false);
  expect(markSyllables("도서관", "도시관").map((m) => m.ok)).toEqual([true, false, true]);
  expect(explainSpelling("없다", "업다")).toContain("patchim");

  const words = checkDictation("저는 학교에 가요.", "저는 학꾜에 가요");
  expect(words.map((w) => w.ok)).toEqual([true, false, true]);
  expect(words[1]).toMatchObject({ phonetic: "학꾜에", wroteSound: true });
  expect(dictationMistake({ ko: "저는 가요.", vi: "" }, "저는가요")).toBeNull();

  const now = Date.parse("2026-12-23T03:00:00Z");
  const sentence = { ko: "저는 가요.", vi: "Tôi đi." };
  expect(nextSpeakingRecord(undefined, { ...sentence, score: 90, passed: true }, now).dueAt).toBeUndefined();
  let record = nextSpeakingRecord(undefined, { ...sentence, score: 40, passed: false }, now);
  expect(dueSpeaking({ a: record }, now)).toHaveLength(0);
  expect(dueSpeaking({ a: record }, now + DAY)).toHaveLength(1);
  // A second try the same day keeps tomorrow's review.
  expect(nextSpeakingRecord(record, { ...sentence, score: 95, passed: true }, now + 1000).dueAt).toBe(record.dueAt);
  let time = now;
  for (const days of [1, 3, 7, 21]) {
    time += days * DAY;
    record = nextSpeakingRecord(record, { ...sentence, score: 90, passed: true }, time);
  }
  expect(record.dueAt).toBeUndefined();
  expect(record.best).toBe(90);

  expect(readingChars("저는 가요. 네!")).toBe(5);
  const monday = Date.parse("2026-12-21T01:00:00+07:00");
  expect(weeklySpeeds([
    { dayNumber: 1, chars: 100, seconds: 60, at: monday - 2 * 3_600_000 },
    { dayNumber: 2, chars: 100, seconds: 60, at: monday },
    { dayNumber: 3, chars: 300, seconds: 60, at: monday + DAY },
  ])).toEqual([{ week: "14/12", speed: 100, count: 1 }, { week: "21/12", speed: 200, count: 2 }]);
});

test("practice content is complete and the plain style is not flagged as polite", () => {
  expect(GRAMMAR_PAIRS.length).toBeGreaterThanOrEqual(25);
  for (const pair of GRAMMAR_PAIRS) {
    expect(pair.questions).toHaveLength(3);
    for (const q of pair.questions) {
      expect(q.ko).toContain("(  )");
      expect(q.answer).not.toBe(q.wrong);
    }
  }
  expect(scenes.length).toBeGreaterThanOrEqual(15);
  expect(scenes.every((s) => s.lines.length === 4 && s.lines.every((line) => line.every(Boolean)))).toBe(true);
  const essays = TOPIK2_WRITING_PROMPTS.filter((p) => p.questionNumber === 54);
  expect(essays.length).toBeGreaterThanOrEqual(11);
  for (const p of essays) {
    expect(p.referenceKo.length, p.id).toBeGreaterThanOrEqual(600);
    expect(p.referenceKo.length, p.id).toBeLessThanOrEqual(700);
    expect(p.outline).toHaveLength(3);
    const grade = localRubricGrade({ questionNumber: 54, userText: p.referenceKo, referenceKo: "", maxScore: 50 });
    expect(grade.corrections, p.id).toEqual([]);
  }
  const polite = localRubricGrade({ questionNumber: 54, userText: "저는 학생입니다. 책을 읽어요.", referenceKo: "", maxScore: 50 });
  expect(polite.corrections.map((c) => c.original)).toContain("Đuôi lịch sự");
});

test("new practice data survives backup and sync", () => {
  const base = createInitialState();
  const record = nextSpeakingRecord(undefined, { ko: "가요.", vi: "Đi.", score: 30, passed: false }, 1000);
  const later = nextSpeakingRecord(record, { ko: "가요.", vi: "Đi.", score: 80, passed: true }, 2000);
  const mistake = dictationMistake({ ko: "저는 가요.", vi: "Tôi đi." }, "나는 가요")!;
  const local = {
    ...base,
    speaking: { "가요.": record },
    readingSpeed: [{ dayNumber: 1, chars: 50, seconds: 20, at: 5 }],
    mistakes: { [mistake.id]: { questionId: mistake.id, question: mistake, wrongCount: 1, consecutiveCorrect: 0, resolved: false, updatedAt: 1, lastWrongAt: "2026-12-23T00:00:00.000Z" } },
  };
  expect(backupSchema.parse(JSON.parse(JSON.stringify(local)))).toEqual(JSON.parse(JSON.stringify(local)));
  const merged = mergeStates(local, { ...base, speaking: { "가요.": later }, readingSpeed: [{ dayNumber: 2, chars: 9, seconds: 9, at: 3 }] });
  expect(merged.speaking!["가요."]).toEqual(later);
  expect(merged.readingSpeed!.map((r) => r.at)).toEqual([3, 5]);
  const wiped = mergeStates(local, { ...base, resetAt: 1500 });
  expect(wiped.speaking).toEqual({});
  expect(wiped.readingSpeed).toEqual([]);
});

test("typing Korean words schedules the first answer and repeats the missed ones", async ({ page }) => {
  await page.goto("/day/1");
  await page.getByRole("button", { name: /Tự gõ từ/ }).click();
  const words = getLessonByDay(1).vocab.slice(0, 8);
  const input = page.getByLabel("Gõ từ tiếng Hàn");
  await expect(page.getByText(words[0].vietnamese, { exact: true })).toBeVisible();
  await input.fill("틀린말");
  await input.press("Enter");
  await expect(page.getByText(/Chưa đúng/)).toBeVisible();
  await page.keyboard.press("Enter");
  await expect.poll(async () => (await snapshot(page)).srs[words[0].id]?.reps).toBe(1);
  for (const word of [...words.slice(1), words[0]]) {
    await expect(page.getByText(word.vietnamese, { exact: true })).toBeVisible();
    await input.fill(word.korean);
    await input.press("Enter");
    await expect(page.getByText("Đúng!", { exact: true })).toBeVisible();
    await page.keyboard.press("Enter");
  }
  await expect(page.getByText(/Tự gõ đúng ngay lần đầu 7\/8/)).toBeVisible();
  const { srs } = await snapshot(page);
  expect(Object.keys(srs)).toHaveLength(8);
  // The repeat at the end of the round is practice, not a second review.
  expect(srs[words[0].id].reps).toBe(1);
});

test("a typed answer is kept when the learner leaves before moving on", async ({ page }) => {
  await page.goto("/day/1");
  await page.getByRole("button", { name: /Tự gõ từ/ }).click();
  await page.getByRole("button", { name: "Nghe → gõ" }).click();
  const word = getLessonByDay(1).vocab[0];
  await page.getByLabel("Gõ từ tiếng Hàn").fill(word.korean);
  await page.getByRole("button", { name: "Kiểm tra", exact: true }).click();
  await page.getByRole("button", { name: "Ngữ pháp", exact: true }).click();
  await expect.poll(async () => (await snapshot(page)).srs[word.id]?.reps).toBe(1);
});

test("speaking completes only after every sentence passes and weak ones return for review", async ({ page }) => {
  await fakeSpeech(page);
  await page.clock.install({ time: new Date("2026-12-23T03:00:00Z") });
  await page.goto("/day/1?tab=speaking");
  const sentences = getLessonByDay(1).speakingSentences;
  const say = async (index: number, text: string) => {
    await hear(page, text);
    await page.getByRole("button", { name: "Đọc cả câu", exact: true }).nth(index).click();
    await page.getByRole("button", { name: "Dừng chấm", exact: true }).click();
  };
  await say(0, "바나나");
  await expect(page.getByText(/Chưa đạt · cao nhất/)).toBeVisible();
  for (const [i, s] of sentences.entries()) {
    expect((await snapshot(page)).progress[1]?.speakingDone).toBeFalsy();
    await say(i, s.ko);
    await expect(page.getByText(new RegExp(`${i + 1}/3 câu`))).toBeVisible();
  }
  await expect.poll(async () => (await snapshot(page)).progress[1]?.speakingDone).toBe(true);

  await page.goto("/review");
  await expect(page.getByText(/Câu nói đến hạn/)).toHaveCount(0);
  await page.clock.setFixedTime(new Date("2026-12-24T04:00:00Z"));
  await page.reload();
  await expect(page.getByText("Câu nói đến hạn (1)")).toBeVisible();
  await page.getByRole("button", { name: /Đọc lại 1 câu/ }).click();
  await say(0, sentences[0].ko);
  await expect(page.getByText(/Đã ôn hết câu nói/)).toBeVisible();
  await page.goto("/analytics");
  await expect(page.getByText("3/3 câu")).toBeVisible();
});

test("conversation accepts spoken answers and shows a sample", async ({ page }) => {
  await fakeSpeech(page);
  await page.goto("/day/5?tab=speaking");
  await page.getByText(/Hội thoại tình huống/).click();
  await expect(page.getByText("어서 오세요. 몇 분이세요?")).toBeVisible();
  await page.getByText("Xem câu trả lời mẫu").click();
  await expect(page.getByText("두 명이에요.")).toBeVisible();
  await hear(page, "세 명이에요");
  await page.getByRole("button", { name: "Trả lời bằng giọng nói" }).click();
  await page.getByRole("button", { name: "Dừng nói" }).click();
  await expect(page.getByLabel("Trả lời bằng tiếng Hàn")).toHaveValue("세 명이에요");
  await page.getByRole("button", { name: "Gửi", exact: true }).click();
  await expect(page.getByText("주문하시겠어요?")).toBeVisible();
});

test("dictation and grammar errors reach the mistake notebook and can be typed again", async ({ page }) => {
  await page.goto("/day/1?tab=listening");
  const target = getLessonByDay(1).listening.dictationSentences[0];
  await page.getByPlaceholder(/Gõ tiếng Hàn/).first().fill("바나나");
  const check = page.getByRole("button", { name: "Kiểm tra", exact: true }).first();
  await check.click();
  await check.click();
  await expect(page.getByText(/Từ nghe sai/)).toBeVisible();
  const saved = Object.values((await snapshot(page)).mistakes) as { wrongCount: number }[];
  expect(saved.map((m) => m.wrongCount)).toEqual([1]);

  await page.goto("/day/1?tab=grammar");
  await page.getByText("So sánh ngữ pháp dễ nhầm").click();
  await page.getByRole("button", { name: /Trộn 10 câu/ }).click();
  await expect(page.getByText("Câu 1/10")).toBeVisible();
  await page.getByRole("button", { name: "Từng cặp" }).click();
  await page.getByLabel("Cặp ngữ pháp").selectOption("1");
  await page.getByRole("button", { name: "에", exact: true }).first().click();
  await expect(page.getByText(/Chưa đúng, câu này/)).toBeVisible();

  await page.goto("/mistakes?skill=grammar");
  await expect(page.getByText("도서관(  ) 책을 읽어요.")).toBeVisible();
  await page.goto("/mistakes?skill=listening");
  for (const round of [1, 2]) {
    await page.getByLabel("Gõ câu trả lời bằng tiếng Hàn").fill(target.ko);
    await page.getByRole("button", { name: "Kiểm tra", exact: true }).click();
    if (round === 1) await page.getByRole("button", { name: /Làm lại lần 2/ }).click();
  }
  await expect(page.getByText(/Đã xử lý hết lỗi/)).toBeVisible();
});

test("AI corrections become drills and a rewrite shows the score change", async ({ page }) => {
  const result = (score: number) => ({
    estimatedScore: score, maxScore: 50, levelAssessment: "Khá", improvedVersionKo: "저는 학교에 간다.",
    overallFeedbackVi: "Ổn.", gradedBy: "gemini",
    corrections: score === 30 ? [{ original: "저는 학교를 간다.", corrected: "저는 학교에 간다.", reasonVi: "Đích đến dùng 에." }] : [],
  });
  expect(writingMistakes({ ...result(30), gradedBy: "rubric-local" })).toEqual([]);
  let score = 30;
  await page.route("**/api/ai/grade-writing", (route) => route.fulfill({ json: result(score) }));
  await page.goto("/writing");
  await page.getByRole("button", { name: /Câu 54 — Giảm đồ dùng một lần/ }).click();
  await page.getByText("Khung dàn ý").click();
  await expect(page.getByText(/사용량이 늘었다/).first()).toBeVisible();
  const answer = page.getByLabel(/Bài viết của bạn/);
  await answer.fill("저는 학교를 간다.");
  await page.getByRole("button", { name: "Kiểm tra bài viết" }).click();
  await expect(page.getByText(/1 lỗi đã vào Sổ lỗi sai/)).toBeVisible();

  await page.locator("summary", { hasText: "30/50đ" }).click();
  await page.getByRole("button", { name: "Viết lại từ bài này" }).click();
  await expect(answer).toHaveValue("저는 학교를 간다.");
  await answer.fill("저는 학교에 간다.");
  score = 38;
  await page.getByRole("button", { name: "Kiểm tra bài viết" }).click();
  await expect(page.getByText(/Lần trước 30 điểm · tăng 8 điểm/)).toBeVisible();

  await page.getByRole("link", { name: /Luyện sửa 1 lỗi viết/ }).click();
  await expect(page).toHaveURL(/mistakes\?skill=writing/);
  await expect(page.getByRole("heading", { name: /Sổ tay lỗi sai/ })).toBeVisible();
  await expect(page.getByText("저는 학교를 간다.")).toBeVisible();
  await page.getByLabel("Gõ câu trả lời bằng tiếng Hàn").fill("저는 학교에 간다");
  await page.getByRole("button", { name: "Kiểm tra", exact: true }).click();
  await expect(page.getByText("Đích đến dùng 에.")).toBeVisible();
});

test("timed reading saves a plausible speed only", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-12-23T03:00:00Z") });
  await page.goto("/day/1?tab=reading");
  await page.getByText(/Đọc bấm giờ/).click();
  await page.getByRole("button", { name: "Bắt đầu đọc" }).click();
  await page.getByRole("button", { name: "Đọc xong" }).click();
  await expect(page.getByText(/Nhanh quá/)).toBeVisible();
  await page.getByRole("button", { name: "Đọc lại", exact: true }).click();
  await page.clock.fastForward(60_000);
  await page.getByRole("button", { name: "Đọc xong" }).click();
  await expect(page.getByText(/chữ\/phút/).first()).toBeVisible();
  const { readingSpeed } = await snapshot(page);
  expect(readingSpeed).toHaveLength(1);
  await page.goto("/analytics");
  await expect(page.getByText("Từ 21/12")).toBeVisible();
});

test("a later dictionary notice is not cleared by an earlier timer", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-12-23T03:00:00Z") });
  await page.goto("/dictionary");
  const add = async () => {
    await page.getByText("Thêm từ của riêng tôi", { exact: true }).click();
    await page.getByPlaceholder(/설레다/).fill("눈");
    await page.getByPlaceholder(/Hồi hộp/).fill("tuyết");
    await page.getByText(/Lưu từ &/).click();
  };
  await add();
  await expect(page.getByText(/Đã thêm "눈"/)).toBeVisible();
  await page.clock.fastForward(3000);
  await add();
  await expect(page.getByText(/cùng nghĩa đã có/)).toBeVisible();
  await page.clock.fastForward(1500);
  await expect(page.getByText(/cùng nghĩa đã có/)).toBeVisible();
  await page.clock.fastForward(2500);
  await expect(page.getByText(/cùng nghĩa đã có/)).toHaveCount(0);
});
