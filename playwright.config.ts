import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:35180";

export default defineConfig({
  testDir: "./e2e",
  timeout: 60_000,
  use: {
    baseURL,
    browserName: "chromium",
    timezoneId: "Asia/Ho_Chi_Minh",
    serviceWorkers: "block",
    trace: "retain-on-failure",
  },
  webServer: {
    command: "node node_modules/next/dist/bin/next start -H 127.0.0.1 -p 35180",
    url: baseURL,
  },
});
