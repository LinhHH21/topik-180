import { expect, test } from "@playwright/test";
import { TEXTBOOK_SYLLABUS, getTextbookMappingForDay } from "../src/data/textbook-syllabus";

test("every scheduled part is assigned once and Seoul audio covers the book", () => {
  const tracks: number[] = [];
  for (const units of Object.values(TEXTBOOK_SYLLABUS)) {
    expect(units[0].startDay).toBe(1);
    expect(units.at(-1)?.endDay).toBe(180);
    for (const unit of units) {
      const assigned: string[] = [];
      for (let day = unit.startDay; day <= unit.endDay; day++) {
        const plan = getTextbookMappingForDay(day, unit.track);
        expect(plan.unit.id).toBe(unit.id);
        for (const part of plan.todaySubUnits) {
          expect(plan.bookStepVi).toContain(part);
          assigned.push(part);
        }
        if (plan.audioRange) {
          const [start, end] = plan.audioRange;
          expect(plan.todaySubUnits.join(" ")).toContain(`Track ${String(start).padStart(2, "0")}–${String(end).padStart(2, "0")}`);
          for (let track = start; track <= end; track++) tracks.push(track);
        }
      }
      expect(assigned).toEqual(unit.scope?.subUnits ?? []);
    }
  }
  expect(tracks).toEqual(Array.from({ length: 88 }, (_, index) => index + 2));
});

test("Seoul plan, tablet layout, saved parts and listening work together", async ({ page }) => {
  await page.route("https://**", route => route.abort());
  await page.setViewportSize({ width: 768, height: 900 });
  await page.goto("/roadmap");
  await page.getByRole("button", { name: "Giáo trình theo Sách" }).click();
  await expect(page).toHaveURL(/view=syllabus/);
  await page.reload();
  await page.getByRole("button", { name: /Giáo trình ĐH Quốc gia Seoul/ }).click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(768);
  await page.getByLabel("Cho phép xem trước mọi ngày").uncheck();
  await expect(page.locator('main a[href^="/day/"]')).toHaveCount(1);
  await page.getByRole("link", { name: "N1", exact: true }).click();
  await page.locator("summary").filter({ hasText: "Giáo trình đồng hành" }).click();
  const part = page.getByRole("checkbox", { name: /Track 02–05/ });
  await part.click();
  await expect(part).toBeChecked();
  await page.getByRole("button", { name: "Nghe audio giáo án hôm nay" }).click();
  const audio = page.getByLabel("Chọn track Seoul 1A");
  await expect(audio).toHaveValue("2");
  await audio.selectOption("4");
  await page.reload();
  await expect(audio).toHaveValue("4");
  await page.locator("summary").filter({ hasText: "Giáo trình đồng hành" }).click();
  await expect(part).toBeChecked();
  await page.getByRole("button", { name: "Nghe audio giáo án hôm nay" }).click();
  await expect(audio).toHaveValue("2");
});

test("invalid lesson URLs return 404", async ({ request }) => {
  for (const value of ["0", "181", "abc", "1.9"]) {
    expect((await request.get(`/day/${value}`)).status()).toBe(404);
  }
});
