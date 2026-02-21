import { defineConfig, devices } from "@playwright/test";

// Smoke tests for the Blog UI. Reuses a running `pnpm dev` on :3000, otherwise starts one.
export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  reporter: "list",
  use: { baseURL: "http://localhost:3000" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
    // Safari engine on an iPhone screen; no real iOS device to check on
    { name: "iphone", use: { ...devices["iPhone 15"] } },
  ],
  webServer: { command: "pnpm dev", url: "http://localhost:3000", reuseExistingServer: true, timeout: 120_000 },
});
