import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests",
  testMatch: "*.spec.ts",
  timeout: 20000,
  use: {
    baseURL: "http://127.0.0.1:3000",
    launchOptions: { executablePath: process.env.CHROMIUM },
  },
  webServer: {
    command: "npm start",
    url: "http://127.0.0.1:3000/quote",
    reuseExistingServer: true,
  },
});
