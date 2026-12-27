import { expect, test } from "@playwright/test";

for (const width of [390, 1440]) {
  test(`scroll moves feature rows and artwork at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    const row = page.locator(".cw-feature").nth(2);
    const position = () => row.evaluate(el => getComputedStyle(el).translate);
    await row.evaluate(el => {
      el.scrollIntoView({ block: "start" });
      window.scrollBy(0, -window.innerHeight + 60);
    });
    await expect.poll(position).toMatch(/ [1-9][\d.]*px$/);
    await page.evaluate(() => window.scrollBy(0, 250));
    await expect.poll(position).toMatch(/^0px( 0px)?$/);
    const image = page.locator(".cw-art-image");
    await image.evaluate(el => el.scrollIntoView({ block: "center" }));
    await expect.poll(() => image.evaluate(el => getComputedStyle(el).scale)).toBe("1.16");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect.poll(position).toBe("none");
    await expect.poll(() => image.evaluate(el => getComputedStyle(el).scale)).toBe("none");
  });
}
