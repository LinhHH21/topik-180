import { defineConfig } from "@playwright/test";
import base from "./playwright.config";

export default defineConfig({
  ...base,
  testMatch: "reader.spec.ts",
  timeout: 120_000,
  // Full PDF response bodies make browser traces very large and can interrupt
  // trace collection on Windows. Keep failure screenshots for this asset suite.
  use: { ...base.use, trace: "off", screenshot: "only-on-failure" },
  workers: 2,
  projects: [
    { name: "chromium", use: { browserName: "chromium" } },
    { name: "firefox", use: { browserName: "firefox" } },
    { name: "webkit", use: { browserName: "webkit" } },
  ],
});
