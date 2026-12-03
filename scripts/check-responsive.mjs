/* Optional release check. Run with `node scripts/check-responsive.mjs` when
 * Playwright is installed; the repository intentionally does not install a
 * browser just to run this check. */
const { chromium } = await import("playwright").catch(() => ({ chromium: null }));
if (!chromium) {
  console.error("Responsive check blocked: install Playwright to run it.");
  process.exitCode = 2;
} else {
  const browser = await chromium.launch({ headless: true });
  const cases = [
    [1440, 900],
    [390, 844],
  ];
  for (const [width, height] of cases) {
    const page = await browser.newPage({ viewport: { width, height } });
    await page.goto(process.env.ICHOR_URL ?? "http://localhost:5174", { waitUntil: "networkidle" });
    for (const direction of [1, -1]) {
      for (let i = 0; i < 12; i++) {
        await page.mouse.wheel(0, direction * 900);
        await page.waitForTimeout(120);
        const visible = await page.locator("[data-primary]").evaluateAll((nodes) =>
          nodes
            .filter((node) => {
              const style = getComputedStyle(node);
              return style.visibility !== "hidden" && Number(style.opacity) > 0.1;
            })
            .map((node) => {
              const r = node.getBoundingClientRect();
              return {
                name: node.getAttribute("data-primary"),
                x: r.x,
                y: r.y,
                right: r.right,
                bottom: r.bottom,
              };
            }),
        );
        for (let a = 0; a < visible.length; a++)
          for (let b = a + 1; b < visible.length; b++) {
            const left = visible[a];
            const right = visible[b];
            if (
              left.x < right.right &&
              left.right > right.x &&
              left.y < right.bottom &&
              left.bottom > right.y
            )
              throw new Error(`${width}x${height}: ${left.name} overlaps ${right.name}`);
          }
      }
    }
    await page.screenshot({ path: `screenshots/ichor-${width}x${height}.png`, fullPage: false });
    await page.close();
  }
  await browser.close();
  console.log("Responsive forward/reverse checks passed.");
}
