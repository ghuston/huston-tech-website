import { existsSync } from "node:fs";
import { defineConfig } from "@playwright/test";

// The accessibility check scans the exported site in ./out, served by scripts/preview.mjs
// (clean URLs, 404.html and the site-wide headers from public/_headers, including the CSP).
if (!existsSync("out/index.html")) {
  throw new Error("No build found. Run `npm run build` before `npm run test:a11y`.");
}

const baseURL = "http://localhost:4822";

export default defineConfig({
  testDir: "tests/a11y",
  forbidOnly: !!process.env.CI,
  retries: 0,
  // Two workers on CI (Grant, 2026-12-13): with Edit mode's tile sheet the suite is about 380 tests, and on one worker it
  // passed the 10 minute cap below on slower runners (#92: 271 to 318 tests in 10 minutes, none failing). The runner has 4
  // CPUs; every test still runs, with the same assertions and its own page.
  workers: process.env.CI ? 2 : undefined,
  // A cap for a run that hangs, not a speed target: each test still has its own 30 second limit. On one worker 278 tests
  // took about 4.3 minutes on the runner and 320 about 7.7; 10 minutes leaves room for growth inside the a11y job's 15
  // minute limit in ci.yml.
  globalTimeout: 10 * 60 * 1000,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : [["list"]],
  use: {
    baseURL,
    // Animations end in the static design under reduced motion, so scans never catch a half-faded colour.
    reducedMotion: "reduce",
  },
  projects: [
    { name: "desktop", use: { browserName: "chromium", viewport: { width: 1280, height: 720 } } },
    { name: "mobile", use: { browserName: "chromium", viewport: { width: 375, height: 812 }, hasTouch: true } },
  ],
  webServer: {
    command: "npm run preview",
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 30_000,
    stderr: "pipe",
  },
});
