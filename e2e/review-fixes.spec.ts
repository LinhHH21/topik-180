import { expect, test } from "@playwright/test";
import { getLessonByDay } from "../src/data/curriculum";
import { reviewSrsCard } from "../src/lib/srs/fsrs-engine";
import { mergeStates } from "../src/lib/store";
import { backupSchema } from "../src/lib/backup";
import type { LocalStoreState } from "../src/types/curriculum";

test.beforeEach(async ({ context }) => {
  await context.route("https://**", route => route.abort());
  await context.route("**/api/tts?**", route => route.abort());
});

test("cancelled and blank exams leave no mistakes; skipped items can be reviewed later", async ({ page }) => {
  await page.goto("/mock-exams");
  const start = page.locator("#assessment-ii-1 button");
  await start.click();
  page.once("dialog", d => d.dismiss());
  await page.getByRole("button", {name:"Hủy lượt thi"}).click();
  await expect(page.getByRole("button", {name:"Nộp bài thi"})).toBeVisible();
  page.once("dialog", d => d.accept());
  await page.getByRole("button", {name:"Hủy lượt thi"}).click();
  await page.reload();
  await expect(start).toBeVisible();
  expect(await page.evaluate(() => JSON.parse(localStorage.topik180_state_v1).attempts)).toEqual([]);
  await start.click();
  page.once("dialog", d => d.accept());
  await page.getByRole("button", {name:"Nộp bài thi"}).click();
  await expect(page.getByText(/Bỏ trống 100 câu trắc nghiệm/)).toBeVisible();
  const state = await page.evaluate(() => JSON.parse(localStorage.topik180_state_v1));
  expect(state.mistakes).toEqual({});
  expect(state.attempts[0].skillAccuracy).toEqual({});
  expect(state.attempts[0].score).toBe(0);
  await page.reload();
  await page.getByText("Ôn câu bỏ trống", {exact: true}).click();
  const first = page.locator("summary").filter({hasText: /^Câu 1 ·/});
  await first.click();
  await first.locator("..").getByText("Xem đáp án").click();
  await expect(first.locator("..").getByText(/Lịch cố định/)).toBeVisible();
});

for (const skill of ["reading","listening"] as const) {
  test(skill + " records zero correct, keeps a review task, and supports correcting answers", async ({ page }) => {
    await page.goto("/day/1?tab=" + skill);
    const questions = getLessonByDay(1)[skill].questions;
    const questionsUI = page.locator("div.rounded-xl").filter({has: page.locator("button.text-left")});
    for (const q of questions) {
      const box = questionsUI.filter({hasText:q.prompt}).last();
      await box.getByRole("button",{name:q.options!.find(o => o !== q.answer)!,exact:true}).click();
    }
    await expect(page.getByText("Lượt gần nhất: đúng 0/" + questions.length + " câu")).toBeVisible();
    const progress = await page.evaluate(() => JSON.parse(localStorage.topik180_state_v1).progress[1]);
    expect(progress[skill + "Done"]).toBe(false);
    expect(progress[skill + "Result"].missedIds).toHaveLength(questions.length);
    await page.goto("/");
    await expect(page.getByRole("link", {name:/Ôn lại .*đúng 0/}).first()).toBeVisible();
    await page.goto("/day/1?tab=" + skill);
    await page.getByRole("button",{name:"Làm lại các câu sai"}).click();
    for (const q of questions) await questionsUI.filter({hasText:q.prompt}).last().getByRole("button",{name:q.answer,exact:true}).click();
    await expect.poll(() => page.evaluate(key => JSON.parse(localStorage.topik180_state_v1).progress[1][key], skill + "Done")).toBe(true);
  });
}

test("forecast places midnight in the next Vietnam calendar day", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-12-22T16:50:00Z"));
  await page.goto("/");
  await page.waitForFunction(() => !!localStorage.topik180_state_v1);
  await page.evaluate(() => {
    const s = JSON.parse(localStorage.topik180_state_v1);
    ["2026-12-21T12:00:00Z", "2026-12-22T17:00:00Z", "2026-12-22T17:10:00Z"].forEach((dueAt, i) => {
      const id = "v-d001-" + (i + 1);
      s.srs[id] = {vocabId:id,state:2,reps:1,lapses:0,scheduledDays:1,stability:1,difficulty:1,elapsedDays:1,dueAt};
    });
    localStorage.topik180_state_v1 = JSON.stringify(s);
  });
  await page.goto("/analytics");
  const chart = page.getByRole("heading",{name:"Dự báo số thẻ cần ôn 7 ngày tới"}).locator("..");
  await expect(chart.getByText("Hôm nay",{exact:true}).locator("..")).toContainText("1");
  await expect(chart.getByText("+1 ngày",{exact:true}).locator("..").locator("span").first()).toHaveText("2");
});

test("sync in either direction keeps newer mistakes and deleted custom words across backups", async ({page}) => {
  await page.goto("/");
  await page.waitForFunction(() => !!localStorage.topik180_state_v1);
  const base: LocalStoreState = await page.evaluate(() => JSON.parse(localStorage.topik180_state_v1));
  const question = getLessonByDay(1).dailyQuiz[0];
  const id = "v-custom-1";
  const old = {...base, customVocab: [{...getLessonByDay(1).vocab[0],id}],
    srs: {[id]: {vocabId:id,state:2,reps:1,lapses:0,scheduledDays:1,stability:1,difficulty:1,elapsedDays:1,dueAt:"2026-12-21T10:00:00Z"}},
    mistakes: {q: {questionId:question.id,question,resolved:true,consecutiveCorrect:2,wrongCount:1,lastWrongAt:"2026-12-20T03:00:00Z"}}};
  const latest = {...base,deletedVocab:{[id]:Date.now()},mistakes:{q:{...old.mistakes.q,wrongCount:2,consecutiveCorrect:0,resolved:false,lastWrongAt:"2026-12-22T03:00:00Z"}}};
  for(const [a,b] of [[latest,old],[old,latest]]) {
    const restored = backupSchema.parse(mergeStates(a,b));
    expect(restored.mistakes.q).toEqual(latest.mistakes.q);
    expect(restored.customVocab).toEqual([]);
    expect(restored.srs[id]).toBeUndefined();
    expect(restored.deletedVocab).toEqual(latest.deletedVocab);
  }
  const corrected = {...latest, mistakes:{q:{...latest.mistakes.q,resolved:true,consecutiveCorrect:2,updatedAt:Date.parse("2026-12-23T00:00:00Z")}}};
  expect(mergeStates(corrected,latest).mistakes.q.resolved).toBe(true);
});

test("FSRS preserves learning steps and graduates a legacy learning card", () => {
  const first = reviewSrsCard("legacy", undefined, "again", new Date("2026-12-22T01:00:00Z"));
  delete first.learningSteps;
  const second = reviewSrsCard(first.vocabId, first, "good", new Date(first.dueAt));
  expect(second.learningSteps).toBe(1);
  const third = reviewSrsCard(first.vocabId, second, "good", new Date(second.dueAt));
  expect(third.state).toBe(2);
  expect(third.reps).toBe(3);
  expect(third.scheduledDays).toBeGreaterThanOrEqual(1);
});
