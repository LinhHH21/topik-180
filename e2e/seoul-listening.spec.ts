import { expect, test } from "@playwright/test";
import { SEOUL_TRACKS } from "../src/data/seoul-1a";
import { backupSchema } from "../src/lib/backup";

test("every Seoul 1A question has a distinct track and a seekable MP3", async ({ request }) => {
  expect(SEOUL_TRACKS.map((t) => t.track)).toEqual(Array.from({ length: 88 }, (_, i) => i + 2));
  for (const item of SEOUL_TRACKS) {
    expect(new Set(item.options).size).toBe(3);
    expect(item.options).toContain(item.answer);
    const response = await request.get(item.src, { headers: { Range: "bytes=0-99" } });
    expect(response.status(), item.src).toBe(206);
    expect(response.headers()["content-type"]).toContain("audio/mpeg");
    expect((await response.body()).length).toBe(100);
  }
});

test.beforeEach(async ({ context }) => {
  await context.route("https://**", (route) => route.abort());
  await context.route("**/api/tts?**", (route) => route.abort());
});

test("listening controls fit phone, tablet and desktop widths", async ({ page }) => {
  await page.goto("/day/1?tab=listening");
  const card = page.getByRole("region", { name: "Luyện nghe Seoul 1A" });
  await card.getByLabel("Chọn track Seoul 1A").selectOption("46");
  await card.getByRole("button", { name: /Trước ngân hàng/ }).click();
  await expect(card.getByRole("status")).toContainText("Chưa đúng");
  for (const width of [320, 375, 640, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const layout = await card.evaluate((el) => ({
      pageFits: document.documentElement.scrollWidth <= window.innerWidth,
      cardFits: el.scrollWidth <= el.clientWidth,
      playerWidth: el.querySelector("audio")!.clientWidth,
      trackWidth: el.querySelectorAll("select")[1].clientWidth,
    }));
    expect(layout.pageFits, `page at ${width}px`).toBe(true);
    expect(layout.cardFits, `card at ${width}px`).toBe(true);
    expect(layout.playerWidth).toBeGreaterThanOrEqual(250);
    expect(layout.trackWidth).toBeGreaterThanOrEqual(150);
  }
});

test("Seoul practice plays locally and keeps its own score and track on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/day/1?tab=listening");
  const card = page.getByRole("region", { name: "Luyện nghe Seoul 1A" });
  const select = card.getByLabel("Chọn track Seoul 1A");
  const audio = card.locator("audio");
  await expect(select).toHaveValue("12");
  await expect(card.getByText("Student’s Book · Trang 57 (PDF 58)")).toBeVisible();
  await expect(card.getByText("Ôn thêm trong Workbook · Trang 44")).toBeVisible();
  await expect(card.getByText("Nana là người nước nào?")).toBeVisible();
  await expect(card.locator("option[value='89']")).toHaveCount(1);
  expect(await card.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
  await card.getByLabel("Tốc độ nghe Seoul 1A").selectOption("0.75");
  const first = await audio.elementHandle();
  await first.evaluate((el: HTMLAudioElement) => el.play());
  await expect.poll(() => first.evaluate((el: HTMLAudioElement) => el.currentTime)).toBeGreaterThan(0);
  await expect(audio).toHaveJSProperty("playbackRate", 0.75);
  await card.getByRole("button", { name: /Nhật Bản/ }).click();
  await expect(card.getByRole("status")).toContainText("Chưa đúng");
  await card.getByRole("button", { name: "Làm lại" }).click();
  await card.getByRole("button", { name: /Trung Quốc/ }).click();
  await expect(card.getByRole("status")).toContainText("중국 사람");
  await expect(card.getByText("Đã làm đúng 1/88")).toBeVisible();
  await card.getByRole("button", { name: "Track tiếp theo" }).click();
  await expect(select).toHaveValue("13");
  expect(await first.evaluate((el: HTMLAudioElement) => el.paused)).toBe(true);
  await expect(card.getByRole("status")).toHaveCount(0);
  await expect(audio).toHaveJSProperty("playbackRate", 0.75);
  await select.selectOption("2");
  await expect(card.getByLabel("Track trước")).toBeDisabled();
  await expect(card.getByRole("group", { name: "Bài tập nghe trong sách" })).toHaveCount(0);
  await card.getByLabel("Chọn bài Seoul 1A").selectOption("8");
  await expect(select).toHaveValue("80");
  await card.getByRole("button", { name: "Nghe 1", exact: true }).click();
  await expect(select).toHaveValue("86");
  await card.getByRole("button", { name: "Nghe 2", exact: true }).click();
  await expect(select).toHaveValue("87");
  await expect(card.getByText("Student’s Book · Trang 197 (PDF 198)")).toBeVisible();
  await select.selectOption("89");
  await expect(card.getByLabel("Track tiếp theo")).toBeDisabled();
  const snapshot = backupSchema.parse(await page.evaluate(() => JSON.parse(localStorage.topik180_state_v1)));
  expect(snapshot.seoulCorrect).toEqual([12]);
  expect(snapshot.progress[1]?.listeningDone).toBeFalsy();
  expect(snapshot.positions?.[1].seoulTrack).toBe(89);
  await page.reload();
  await expect(select).toHaveValue("89");
  await expect(card.getByText("Đã làm đúng 1/88")).toBeVisible();
  const last = await audio.elementHandle();
  await last.evaluate((el: HTMLAudioElement) => el.play());
  await page.getByRole("button", { name: "Đọc (읽기)" }).click();
  await expect(card).toHaveCount(0);
  expect(await last.evaluate((el: HTMLAudioElement) => el.paused)).toBe(true);
});
