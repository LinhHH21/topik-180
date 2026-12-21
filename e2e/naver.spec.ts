import { test, expect, type Page } from "@playwright/test";

const base = "https://korean.dict.naver.com/kovidict/vietnamese/#/search?query=";

test.beforeEach(async ({ context, page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await context.route("https://**", route => route.abort());
  await context.route("**/api/tts?**", route => route.abort());
  await context.route("https://korean.dict.naver.com/**", route =>
    route.fulfill({ contentType: "text/html", body: "<p>NAVER test</p>" }));
});

async function checkDialog(page: Page, word: string) {
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  const url = base + encodeURIComponent(word);
  await expect(dialog.locator("iframe")).toHaveAttribute("src", url);
  await expect(dialog.getByRole("link", { name: "Mở riêng" })).toHaveAttribute("href", url);
  await expect(dialog.locator("iframe")).toHaveAttribute("referrerpolicy", "no-referrer");
  expect(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  await dialog.getByRole("button", { name: "Đóng từ điển" }).click();
  await expect(dialog).toHaveCount(0);
}

test("NAVER search only sends a submitted word and preserves the local filter", async ({ page }) => {
  const lookups: string[] = [];
  page.on("request", r => { if (r.url().startsWith("https://korean.dict.naver.com/")) lookups.push(r.url()); });
  await page.goto("/dictionary");
  const input = page.getByRole("textbox", { name: "Tra từ điển" });
  await input.fill("   ");
  await input.press("Enter");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await input.fill("학생");
  await expect(page.getByRole("button", { name: "Nghe 학생", exact: true })).toBeVisible();
  expect(lookups).toEqual([]);
  await input.press("Enter");
  await checkDialog(page, "학생");
  await expect(input).toHaveValue("학생");
  await page.getByRole("button", { name: "Tra NAVER: 학생", exact: true }).click();
  await checkDialog(page, "학생");
  await input.fill("  học sinh & #1?  ".normalize("NFD"));
  await page.getByRole("button", { name: "Tra NAVER Hàn–Việt" }).click();
  await checkDialog(page, "học sinh & #1?");
  await expect(page).toHaveURL(/\/dictionary$/);
});

test("NAVER dialog leaves the flashcard and SRS grade unchanged", async ({ page }) => {
  await page.goto("/day/1");
  const lookup = page.getByRole("button", { name: /^Tra NAVER:/ }).first();
  await expect(lookup).toBeVisible();
  const word = (await lookup.getAttribute("aria-label"))!.replace("Tra NAVER: ", "");
  await lookup.click();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Space");
  await page.keyboard.press("3");
  await checkDialog(page, word);
  await expect(page.getByText(/Thẻ 1 \/ 8/)).toBeVisible();
  expect(await page.evaluate(() => Object.keys(JSON.parse(localStorage.topik180_state_v1).srs))).toHaveLength(0);
});
