import { expect, test } from "@playwright/test";

test("hourly preview responds to keys with and without motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const preview = page.locator(".hero-preview-enter");
  await expect(preview).toHaveCSS("animation-name", "cwUnfold");
  const demand = page.getByRole("slider", { name: "Explore hourly demand" });
  await demand.focus();
  await demand.press("End");
  await expect(preview.locator(".cw-reading")).toContainText("23:00");
  await expect(preview.locator('[data-selected="true"]')).toHaveCount(1);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(preview).toHaveCSS("animation-name", "none");
  await demand.press("ArrowLeft");
  await expect(preview.locator(".cw-reading")).toContainText("22:00");
  await expect(preview.locator(".bar-grow").first()).toHaveCSS("animation-name", "none");
});

test("dashboard draws columns and area plots as they enter view", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/dashboard");
  const column = page.locator(".recharts-bar-rectangle").first();
  const area = page.locator(".recharts-area").first();
  await page.locator(".recharts-wrapper").first().scrollIntoViewIfNeeded();
  await expect(column).toHaveCSS("animation-name", "cwBars");
  await page.locator(".recharts-wrapper").last().scrollIntoViewIfNeeded();
  await expect(area).toHaveCSS("animation-name", "cwTrace");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(column).toHaveCSS("animation-name", "none");
  await expect(area).toHaveCSS("animation-name", "none");
});
