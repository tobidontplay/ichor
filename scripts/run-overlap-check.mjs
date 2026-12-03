import { chromium } from "playwright";

const executablePath =
  process.env.PLAYWRIGHT_CHROMIUM_PATH ??
  "/Users/sunless/Library/Caches/ms-playwright/chromium-1234/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing";
const url = process.env.ICHOR_URL ?? "http://localhost:5174/";
const viewports = [
  [1440, 900],
  [1024, 768],
  [390, 844],
];
const browser = await chromium.launch({ headless: true, executablePath });
const results = [];
for (const [width, height] of viewports) {
  const page = await browser.newPage({ viewport: { width, height } });
  await page.goto(`${url}?debug=overlap`, { waitUntil: "networkidle" });
  await page.waitForTimeout(250);
  const result = await page.evaluate(async () => {
    if (!window.__checkOverlap) throw new Error("window.__checkOverlap was not installed");
    return window.__checkOverlap();
  });
  for (const failure of result.failures) {
    await page.evaluate((scroll) => {
      const drive = window.__drive;
      drive?.setPhase?.("ascent");
      drive?.seek?.(scroll / 100);
    }, failure.scroll);
    await page.waitForTimeout(50);
    await page.screenshot({ path: `screenshots/overlap-${width}x${height}-${failure.scroll}.png` });
  }
  results.push({ viewport: `${width}x${height}`, failures: result.count });
  await page.close();
}
await browser.close();
console.table(results);
if (results.some((result) => result.failures > 0)) process.exitCode = 1;
