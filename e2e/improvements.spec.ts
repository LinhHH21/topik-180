import { test, expect } from "@playwright/test";
import { getAllLessons, pickQuizWords } from "../src/data/curriculum";
import { MOCK_EXAMS } from "../src/data/mock-exams";
import { historicalPoints } from "../src/lib/exam-score";
import { localRubricGrade } from "../src/lib/writing-check";
import { recommendation, weeklyDays, sessionPlan } from "../src/lib/session-plan";
import { TOPIK2_WRITING_PROMPTS } from "../src/data/writing-prompts";

test.beforeEach(async ({ context }) => {
  await context.route("https://**", (r) => r.abort());
  await context.route("**/api/tts?**", (r) => r.abort());
});

test("180 lessons have practice variants, stable word IDs and balanced quizzes", () => {
  const days = getAllLessons();
  // Reused passages are labelled as reviews and get their own questions instead of a generated sentence.
  for (const d of days) {
    const source = d.reading.reviewOfDay;
    if (source) expect(days[source - 1].reading.passageKo).toBe(d.reading.passageKo);
    else expect(days.filter((o) => !o.reading.reviewOfDay && o.reading.passageKo === d.reading.passageKo)).toHaveLength(1);
  }
  for (const read of [
    (l: (typeof days)[number]) => l.reading.passageKo + JSON.stringify(l.reading.questions),
    (l: (typeof days)[number]) => JSON.stringify(l.listening.dialogue),
    (l: (typeof days)[number]) => JSON.stringify(l.speakingSentences),
  ]) {
    expect(new Set(days.map(read)).size).toBe(180);
  }
  expect(days[17].vocab.map((v) => v.korean)).not.toContain("젓가락");
  expect(days[17].vocab.map((v) => v.korean)).not.toContain("냉장고");
  expect(days[7].vocab.find((v) => v.korean === "맑다")?.exampleVi).toContain("Nước biển");
  expect(days[10].vocab.find((v) => v.korean === "한국")?.exampleVi).toBe("Tôi sống ở Hàn Quốc.");
  expect(days.slice(0, 60).flatMap(d => d.vocab).filter(v => v.exampleVi.trim())).toHaveLength(960);
  const vocab = days.flatMap((d) => d.vocab);
  expect(new Set(vocab.map((v) => v.id)).size).toBe(2880);
  expect(vocab.every((v) => v.exampleKo !== v.korean + "." && !!(v.exampleVi || v.definitionVi))).toBe(
    true,
  );
  for (const d of days) {
    const selected = [0, 1, 2, 3].flatMap((i) => pickQuizWords(d.vocabQuiz, i));
    expect(new Set(selected.map((q) => q.id)).size).toBe(16);
    expect(
      [...d.dailyQuiz, ...selected].every(
        (q) => q.options?.includes(q.answer) && new Set(q.options).size === q.options.length,
      ),
    ).toBe(true);
  }
  const pool = days[0].vocabQuiz;
  expect(pickQuizWords(pool, 1, [pool[3].id])[0]).toEqual(pool[3]);
});

test("writing checks reject repetitions and long sample meets the target", () => {
  const result = localRubricGrade({
    questionNumber: 53,
    maxScore: 30,
    userText: "조사 결과 증가 원인 전망이다. ".repeat(12),
    referenceKo: "",
  });
  expect(result.estimatedScore).toBe(0);
  expect(result.corrections.map((c) => c.original)).toContain("Lặp nội dung");
  const count = TOPIK2_WRITING_PROMPTS.find((p) => p.questionNumber === 54)!.referenceKo.length;
  expect(count).toBeGreaterThanOrEqual(600);
  expect(count).toBeLessThanOrEqual(700);
});

test("home plan adapts, persists minutes and hydrates on another date", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.clock.setFixedTime(new Date("2027-01-04T05:00Z"));
  await page.goto("/");
  const option = page.getByRole("button", { name: "15 phút" });
  await option.click();
  await expect(option).toHaveAttribute("aria-pressed", "true");
  await page.reload();
  await expect(option).toHaveAttribute("aria-pressed", "true");
  const state = await page.evaluate(() => JSON.parse(localStorage.topik180_state_v1));
  expect(errors).toEqual([]);
  state.studyDates = { "2027-01-03": 2, "2027-01-04": 9, "2027-01-05": 1 };
  expect(weeklyDays(state, "2027-01-04")).toBe(1);
  state.mistakes = { x: { resolved: false, question: { skill: "grammar" } } };
  expect(recommendation(state)?.href).toBe("/mistakes?skill=grammar");
  for (const budget of [15, 30, 60]) {
    const tasks = sessionPlan(state, 5, 16, budget);
    expect(tasks.reduce((a, t) => a + t.minutes, 0)).toBeLessThanOrEqual(budget);
    expect(tasks[0].href).toBe("/review");
  }
  state.mistakes.x.resolved = true;
  expect(recommendation(state)).toBeNull();
});

test("placement is opt-in and does not award skipped days", async ({ page }) => {
  await page.goto("/placement");
  await page.waitForFunction(() => !!localStorage.topik180_state_v1);
  for (const n of [1, 2, 0, 1, 2, 0, 1, 0, 2])
    await page.locator("main button.practice-choice").nth(n).click();
  const apply = page.getByRole("button", { name: "Áp dụng ngày 121" });
  await expect(apply).toBeVisible();
  expect(await page.evaluate(() => JSON.parse(localStorage.topik180_state_v1).settings.currentDay)).toBe(
    1,
  );
  await apply.click();
  await expect(page.getByText(/Tiếp tục ngày 121/)).toBeVisible();
  expect(await page.evaluate(() => JSON.parse(localStorage.topik180_state_v1).progress)).toEqual({});
});

test("small screens show the first flashcard and keep extra exercises accessible", async ({ page }) => {
  await page.goto("/day/1");
  for (const [width, height] of [
    [360, 800],
    [390, 844],
  ]) {
    await page.setViewportSize({ width, height });
    for (const el of [
      page.getByText("안녕하세요", { exact: true }).first(),
      page.getByRole("button", { name: "Nghe phát âm", exact: true }),
      page.getByRole("button", { name: "Lật thẻ", exact: true }),
    ]) {
      await expect(el).toBeVisible();
      const rect = (await el.boundingBox())!;
      expect(rect.y + rect.height).toBeLessThan(height - 54);
    }
  }
  await page.getByText("Điền từ trong ngữ cảnh").click();
  await page.getByText("Gợi ý âm tiết").click();
  await page.getByRole("button", { name: "Ngữ pháp", exact: true }).click();
  await page.getByText("So sánh ngữ pháp dễ nhầm").click();
  await page.getByLabel("Cặp ngữ pháp").selectOption("1");
  await page.getByRole("button", { name: "에서", exact: true }).first().click();
  await expect(page.getByText(/Đúng! 읽다/)).toBeVisible();
  await page.getByRole("button", { name: "Viết (쓰기)" }).click();
  await page.getByText("Tự dịch Việt → Hàn").click();
  await page.getByLabel("Bản dịch tiếng Hàn").fill("안녕하세요?");
  await page.getByText("Đối chiếu câu mẫu").click();
  await expect(page.getByText(/Cụm từ cần đối chiếu/)).toBeVisible();
});

test("conversation progresses offline and supports restarting", async ({ page }) => {
  await page.route("**/api/conversation", (r) => r.abort());
  await page.goto("/day/1?tab=speaking");
  await page.getByText(/Hội thoại tình huống/).click();
  // Opens on the scene for the lesson topic (day 1: greetings); any other one can be picked.
  await expect(page.getByText("어느 나라 사람이에요?")).toHaveCount(0);
  await expect(page.getByText(/처음 뵙겠습니다/)).toBeVisible();
  await page.getByLabel("Tình huống", { exact: true }).selectOption({ label: "Mua sắm" });
  await page.getByLabel(/Dùng AI/).check();
  await page.getByLabel("Trả lời bằng tiếng Hàn").fill("바지를 사고 싶어요.");
  await page.getByRole("button", { name: "Gửi", exact: true }).click();
  await expect(page.getByText(/AI hiện không khả dụng/)).toBeVisible();
  await expect(page.getByText("어떤 색을 좋아하세요?")).toBeVisible();
  await page.getByRole("button", { name: "Bắt đầu lại", exact: true }).first().click();
  await expect(page.getByText("어떤 색을 좋아하세요?")).toHaveCount(0);
});

test("monthly link and complete exam preserve writing through reload and submission", async ({
  page,
}) => {
  await page.goto("/day/150");
  await expect(page.getByText(/Vào đề thi tháng/)).toHaveAttribute("href", "/mock-exams#topik-2-long-1");
  await page.goto("/mock-exams");
  await page.getByRole("button", { name: "Thi đủ ba kỹ năng" }).click();
  await expect(page.getByText(/0\/104 câu/)).toBeVisible();
  for (const n of [51, 52, 53, 54]) {
    await page
      .locator("summary")
      .filter({ hasText: "Câu " + n })
      .click();
    await page.getByLabel("Viết câu " + n).fill("연습 " + n);
  }
  await page.reload();
  await expect(page.getByText(/4\/104 câu/)).toBeVisible();
  page.on("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Nộp bài thi" }).click();
  await expect(page.getByText(/chưa tính tổng/)).toBeVisible();
  await page.locator("summary").filter({ hasText: "Câu 54" }).click();
  await expect(page.getByLabel("Viết câu 54", {exact:true})).toHaveValue("연습 54");
  await expect(page.getByLabel("Viết câu 54", {exact:true})).toHaveJSProperty("readOnly", true);
  for (const n of [51,52,53,54]) await page.getByLabel("Điểm viết câu "+n).selectOption("5");
  await expect(page.getByText(/Tổng tham khảo 20\/300/)).toBeVisible();
  await page.reload();
  await page.getByText("Xem lại bài viết gần nhất").click();
  await expect(page.getByText("연습 54", { exact: true })).toBeVisible();
  await expect(page.getByText(/Tổng tham khảo 20\/300/)).toBeVisible();
  await page.getByLabel("Điểm viết câu 54").selectOption("");
  await expect(page.getByText(/chưa tính tổng/)).toBeVisible();
});

test("assessment materials are independent of lessons and practice papers", () => {
  const materials = new Set<string>();
  const normalize = (s: string) => s.normalize("NFC").replace(/[\p{P}\s]/gu, "");
  for (const day of getAllLessons()) {
    materials.add(normalize(day.reading.passageKo));
    materials.add(normalize(day.listening.dialogue.map(l => l.ko).join(" ")));
    for (const q of [...day.reading.questions, ...day.listening.questions, ...day.dailyQuiz]) {
      materials.add(normalize(q.contextKo ?? q.audioText ?? ""));
    }
  }
  for (const exam of MOCK_EXAMS.filter(e => !e.id.startsWith("assessment-"))) {
    for (const q of exam.questions) materials.add(normalize(q.audioText ?? q.contextKo ?? ""));
  }
  for (const exam of MOCK_EXAMS.filter(e => e.id.startsWith("assessment-"))) {
    const texts = new Set(exam.questions.map(q => normalize(q.audioText ?? q.contextKo ?? "")));
    expect(texts.size).toBe(exam.questions.length / 2);
    for (const material of texts) {
      expect(material).toBeTruthy();
      expect(materials.has(material)).toBe(false);
      materials.add(material);
    }
  }
});

test("placement checks the missed skill and resets both answers", async ({ page }) => {
  await page.goto("/placement");
  const choose = async (answers: number[]) => {
    for (const index of answers) await page.locator("main button.practice-choice").nth(index).click();
  };
  for (const [answers, extra, day] of [
    [[0,2,0,1,2,0,1,0,2], [1,0], 121],
    [[0,2,0,1,2,0,1,0,2], [0,0], 1],
    [[1,2,0,0,2,0,1,0,0], [1,2], 121],
    [[1,2,0,0,2,0,1,0,0], [1,0], 31],
    [[0,1,2,2,0,2,0,2,1], [], 1],
  ] as const) {
    await choose([...answers]);
    if (extra.length) await expect(page.getByText(/Xác nhận 1\/2/)).toBeVisible();
    await choose([...extra]);
    await expect(page.getByRole("heading", {name: "Gợi ý bắt đầu từ ngày " + day, exact: true})).toBeVisible();
    await page.getByRole("button", {name:"Thử lại"}).click();
  }
});

test("assessment results survive reload, repeat and a later quiz", async ({ page }) => {
  const exam = MOCK_EXAMS.find(e => e.id === "assessment-i-1")!;
  await page.goto("/analytics");
  await expect(page.getByText("Chưa có kết quả thi thử")).toBeVisible();
  await page.goto("/mock-exams");
  page.on("dialog", d => d.accept());
  const q = exam.questions[1];
  for (const count of [1, 2]) {
    await page.locator("#" + exam.id).getByRole("button").click();
    await page.locator("#q-" + q.id).locator("button.korean-text").filter({ hasText: q.answer }).click();
    await page.reload();
    await expect(page.getByText("Đã trả lời 1/70 câu")).toBeVisible();
    await page.getByRole("button", {name:"Nộp bài thi"}).click();
    await expect(page.getByText("Đã nộp đề này " + count + " lần")).toBeVisible();
    await page.getByRole("button", {name:"Chọn đề khác"}).click();
  }
  await page.evaluate(() => {
    const state = JSON.parse(localStorage.topik180_state_v1);
    const recent = {...state.attempts[0], id: "daily", dayNumber: 1, examId: undefined, createdAt: new Date(Date.now()+10000).toISOString()};
    state.attempts.unshift(recent);
    localStorage.topik180_state_v1 = JSON.stringify(state);
  });
  await page.goto("/analytics");
  await expect(page.getByText("Nghe " + q.points + "/100 · Đọc 0/100")).toBeVisible();
  const attempt = await page.evaluate(() => JSON.parse(localStorage.topik180_state_v1).attempts.find((a: {examId?: string}) => a.examId));
  delete attempt.examPoints;
  expect(historicalPoints(attempt, exam)).toEqual({listening:q.points, reading:0});
  expect(historicalPoints({...attempt,wrongQuestionIds:[],skippedQuestionIds:[]}, exam)).toBeUndefined();
});

test("the flashcard and dictionary translate the same sense of 정말", async ({ page }) => {
  const sentence = "Bộ phim này thật sự rất hay.";
  await page.goto("/day/11");
  await page.getByRole("button", { name: "Xem nghĩa của 정말" }).click();
  await expect(page.getByText(sentence, { exact: true })).toBeVisible();
  await page.goto("/dictionary");
  await page.getByRole("textbox", { name: "Tra từ điển" }).fill("정말");
  await expect(page.getByText(sentence, { exact: true })).toBeVisible();
});
