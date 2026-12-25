import { expect, test } from "@playwright/test";
import { createHash } from "node:crypto";

// A tiny original PDF fixture keeps this check independent of personal textbooks.
function samplePdf(label = "Reader test") {
  const stream = `BT /F1 24 Tf 30 160 Td (${label}) Tj ET`;
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R 4 0 R 5 0 R] /Count 3 >>",
    ...[0, 1, 2].map(() => "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 250 200] /Resources << /Font << /F1 6 0 R >> >> /Contents 7 0 R >>"),
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
  ];
  let text = "%PDF-1.4\n";
  const offsets = [0];
  objects.forEach((object, index) => { offsets.push(Buffer.byteLength(text)); text += `${index + 1} 0 obj\n${object}\nendobj\n`; });
  const xref = Buffer.byteLength(text);
  text += `xref\n0 8\n0000000000 65535 f \n${offsets.slice(1).map(offset => `${String(offset).padStart(10, "0")} 00000 n \n`).join("")}trailer\n<< /Size 8 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return { name: "reader-test.pdf", mimeType: "application/pdf", buffer: Buffer.from(text) };
}

test.beforeEach(async ({ context }) => {
  await context.route("https://**", route => route.abort());
});

test("reader opens a local PDF and restores notes, bookmarks and the last page", async ({ page }) => {
  await page.route("**/books/*.pdf", route => route.fulfill({ status: 404 }));
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto("/seoul-workbook/1a/read#page-2");
  await expect(page.getByRole("heading", { name: "Một chút tiếng Hàn mỗi ngày." })).toBeVisible();
  await page.locator("input[type=file]").setInputFiles(samplePdf());
  await expect(page.locator("canvas")).toBeVisible();
  await expect(page.locator(".reader-rendering")).toHaveCount(0);
  await expect(page.locator("#reader-page")).toHaveValue("2");
  await page.getByRole("button", { name: "Trang sau", exact: true }).click();
  await expect(page).toHaveURL(/#page-3$/);
  await expect(page.getByRole("button", { name: "Trang sau", exact: true })).toBeDisabled();
  await page.getByRole("button", { name: "Đánh dấu trang", exact: true }).click();
  await page.getByRole("tab", { name: "Ghi chú & tra từ" }).click();
  await page.locator("#reader-note").fill("Ôn lại câu này.");
  await page.reload();
  await expect(page.locator("canvas")).toBeVisible();
  await page.getByRole("tab", { name: "Ghi chú & tra từ" }).click();
  await expect(page.locator("#reader-note")).toHaveValue("Ôn lại câu này.");
  await expect(page.getByRole("button", { name: "Đánh dấu trang", exact: true })).toHaveAttribute("aria-pressed", "true");
  await page.locator("#reader-note").press("ArrowLeft");
  await expect(page.locator("#reader-page")).toHaveValue("3");
  await page.locator("#reader-page").fill("1");
  await page.locator("#reader-page").press("Enter");
  await expect(page.locator("#reader-note")).toHaveValue("");
  await page.getByRole("tab", { name: /File nghe/ }).click();
  await page.locator("#reader-unit").selectOption("1");
  await page.getByRole("button", { name: /Track 11/ }).click();
  await expect(page.locator("audio")).toHaveAttribute("src", "/audio/seoul-1a/11.mp3");
  await page.getByLabel("Tốc độ nghe").selectOption("0.75");
  expect(await page.locator("audio").evaluate((element: HTMLAudioElement) => element.playbackRate)).toBe(0.75);
  for (const width of [320, 375, 768, 1440]) {
    await page.setViewportSize({ width, height: 850 });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
  expect(errors).toEqual([]);
});

test("reader rejects invalid PDFs and library links open the correct book", async ({ page }) => {
  await page.route("**/books/*.pdf", route => route.fulfill({ status: 404 }));
  await page.goto("/library");
  await page.getByRole("link", { name: /Bài tập Seoul 1A/ }).click();
  await expect(page).toHaveURL(/\/seoul-workbook\/1a\/read/);
  await expect(page.getByRole("heading", { name: "Một chút tiếng Hàn mỗi ngày." })).toBeVisible();
  await page.locator("input[type=file]").setInputFiles({ name: "invalid.pdf", mimeType: "application/pdf", buffer: Buffer.from("not a PDF") });
  await expect(page.getByRole("alert").filter({ hasText: "Không mở được PDF" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Mở PDF", exact: true })).toBeEnabled();
});

for (const book of [
  { route: "/seoul/1a/read", file: "/books/seoul-1a.pdf", name: "Seoul sơ cấp 1A.pdf", pages: 261, sha256: "c487b60e3dfee23884880490781be9db631d28b8edafee1479f529d5f8dc3361" },
  { route: "/seoul-workbook/1a/read", file: "/books/seoul-1a-workbook.pdf", name: "SNU_Korean_1A_Workbook.pdf", pages: 250, sha256: "ae8d3bda2de340d7410703a13025c30fc9e89053a48bbc8384154ea8647054af" },
]) {
  test(`bundled textbook opens without choosing a file: ${book.name}`, async ({ page, request }) => {
    const response = await request.get(book.file, { headers: { Range: "bytes=0-1023" } });
    expect(response.status()).toBe(206);
    expect(response.headers()["content-type"]).toContain("application/pdf");
    expect((await response.body()).subarray(0, 5).toString()).toBe("%PDF-");
    const full = await request.get(book.file);
    expect(full.status()).toBe(200);
    expect(createHash("sha256").update(await full.body()).digest("hex")).toBe(book.sha256);
    await full.dispose();
    await page.goto(`${book.route}#page-27`);
    await expect(page.locator("canvas")).toBeVisible({ timeout: 45000 });
    await expect(page.locator(".reader-rendering")).toHaveCount(0, { timeout: 30000 });
    await expect(page.locator(".reader-filename")).toHaveText(book.name);
    await expect(page.locator(".reader-page-total")).toHaveText(`${book.pages} trang`);
    await expect(page.locator("#reader-page")).toHaveValue("27");
    await expect(page.locator(".reader-error")).toHaveCount(0);
    await page.getByRole("button", { name: "Trang sau", exact: true }).click();
    await page.goto(book.route);
    await expect(page.locator("canvas")).toBeVisible({ timeout: 45000 });
    await expect(page.locator("#reader-page")).toHaveValue("28");
  });
}

test("textbooks keep separate notes, bookmarks and resume positions", async ({ page }) => {
  for (const [route, note, number] of [
    ["/seoul/1a/read", "Ghi chú giáo trình", 12],
    ["/seoul-workbook/1a/read", "Ghi chú Workbook", 27],
  ] as const) {
    await page.goto(`${route}#page-${number}`);
    await expect(page.locator("canvas")).toBeVisible({ timeout: 45000 });
    await page.getByRole("tab", { name: "Ghi chú & tra từ" }).click();
    await expect(page.locator("#reader-note")).toHaveValue("");
    await page.locator("#reader-note").fill(note);
    await page.getByRole("button", { name: "Đánh dấu trang", exact: true }).click();
  }
  for (const [route, note, number] of [
    ["/seoul/1a/read", "Ghi chú giáo trình", 12],
    ["/seoul-workbook/1a/read", "Ghi chú Workbook", 27],
  ] as const) {
    await page.goto(route);
    await expect(page.locator("#reader-page")).toHaveValue(String(number), { timeout: 45000 });
    await page.getByRole("tab", { name: "Ghi chú & tra từ" }).click();
    await expect(page.locator("#reader-note")).toHaveValue(note);
    await expect(page.locator(".reader-bookmarks button")).toHaveCount(1);
    await expect(page.locator(".reader-bookmarks button")).toContainText(`Trang ${number}`);
  }
});

test("reader navigation clamps pages, zooms and handles panel visibility", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto("/seoul-workbook/1a/read#page-9999");
  await expect(page.locator("canvas")).toBeVisible({ timeout: 45000 });
  await expect(page.locator("#reader-page")).toHaveValue("250", { timeout: 45000 });
  await expect(page.getByRole("button", { name: "Trang sau", exact: true })).toBeDisabled();
  await expect(page.locator(".reader-rendering")).toHaveCount(0);
  await page.getByRole("button", { name: "Phóng to", exact: true }).click();
  await expect(page.locator(".reader-zoom")).toHaveText("120%");
  await page.getByTitle("Vừa chiều rộng").click();
  await expect(page.locator(".reader-zoom")).toHaveText("100%");
  await page.locator("#reader-page").fill("1");
  await page.locator("#reader-page").press("Enter");
  await expect(page.getByRole("button", { name: "Trang trước", exact: true })).toBeDisabled();
  await page.locator(".reader-mode").click();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("#reader-page")).toHaveValue("2");
  await page.getByRole("button", { name: "Ẩn bảng học tập" }).click();
  await expect(page.getByRole("complementary")).toHaveCount(0);
  await page.getByRole("button", { name: "Hiện bảng học tập" }).click();
  await expect(page.getByRole("complementary")).toBeVisible();
  expect(errors).toEqual([]);
});

test("reader plays the selected recording and applies repeat and playback speed", async ({ page }) => {
  await page.goto("/seoul/1a/read");
  await expect(page.locator("canvas")).toBeVisible({ timeout: 45000 });
  await page.locator("#reader-unit").selectOption("1");
  await page.getByRole("button", { name: /Track 11/ }).click();
  await page.locator("audio").evaluate(async (element: HTMLAudioElement) => { await element.play(); });
  await expect.poll(() => page.locator("audio").evaluate((element: HTMLAudioElement) => element.currentTime)).toBeGreaterThan(0);
  await page.getByLabel("Tốc độ nghe").selectOption("0.75");
  await page.getByRole("button", { name: "Lặp lại" }).click();
  expect(await page.locator("audio").evaluate((element: HTMLAudioElement) => ({ speed: element.playbackRate, loop: element.loop }))).toEqual({ speed: 0.75, loop: true });
  await page.locator("audio").evaluate((element: HTMLAudioElement) => { element.pause(); });
});

test("reader renders on mobile and tablet without page overflow", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto("/seoul-workbook/1a/read#page-27");
  await expect(page.locator("canvas")).toBeVisible({ timeout: 45000 });
  for (const width of [320, 375, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 850 });
    await expect(page.locator(".reader-rendering")).toHaveCount(0, { timeout: 30000 });
    await expect.poll(() => page.locator("canvas").evaluate((canvas: HTMLCanvasElement) => canvas.width)).toBeGreaterThan(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${width}px`).toBe(true);
    await page.getByRole("tab", { name: "Ghi chú & tra từ" }).click();
    await expect(page.locator("#reader-note")).toBeVisible();
    await page.getByRole("tab", { name: /File nghe/ }).click();
  }
  expect(errors).toEqual([]);
});
