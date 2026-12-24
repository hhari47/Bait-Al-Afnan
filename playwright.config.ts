import { defineConfig } from "@playwright/test";
const baseURL = "http://127.0.0.1:3211";
export default defineConfig({
  testDir: "./tests",
  workers: 2,
  timeout: 100000,
  reporter: "list",
  use: {
    baseURL,
    channel: process.platform === "win32" ? "msedge" : undefined,
    reducedMotion: "reduce",
    screenshot: "only-on-failure",
  },
  webServer: {
    command: "npm run start -- --port 3211",
    url: baseURL + "/en",
    reuseExistingServer: !process.env.CI,
    timeout: 60000,
  },
});
