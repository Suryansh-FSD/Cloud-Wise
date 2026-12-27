import { expect, test } from "@playwright/test";

const CORE_ROUTES = [
  "/",
  "/dashboard",
  "/workload",
  "/recommendation",
  "/cost-comparison",
  "/simulator",
  "/scenarios",
  "/compare",
  "/how-we-decide",
  "/api-docs",
  "/account",
];

test.describe("CloudWise E2E Production QA", () => {
  test("all pages render with zero console/page errors and theme toggle works", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (msg) => {
      if (msg.type() === "error" && !msg.text().includes("status of 401")) {
        errors.push(msg.text());
      }
    });

    for (const route of CORE_ROUTES) {
      const t0 = Date.now();
      const res = await page.goto(route, { waitUntil: "domcontentloaded" });
      expect(res?.status(), `Route ${route} status`).toBeLessThan(400);
      const elapsed = Date.now() - t0;
      expect(elapsed, `Route ${route} load time`).toBeLessThan(15_000);
    }

    // Theme toggle on /dashboard
    await page.goto("/dashboard", { waitUntil: "domcontentloaded" });
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await page.getByRole("button", { name: "Toggle color theme" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    await page.getByRole("button", { name: "Toggle color theme" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

    expect(errors).toEqual([]);
  });

  test("workload templates, custom traffic, recommendation, cost & PDF export", async ({
    page,
  }) => {
    await page.goto("/workload", { waitUntil: "domcontentloaded" });

    // Cycle through all 6 templates
    for (const tpl of [
      "College ERP",
      "Food Delivery",
      "E-commerce",
      "Video Streaming",
      "Campus Portal",
      "Custom Workload",
    ]) {
      await page.getByRole("button", { name: new RegExp(tpl) }).click();
    }

    // Select Food Delivery and customize hour 0
    await page.getByRole("button", { name: /Food Delivery/ }).click();
    const hour0 = page.locator('input[type="number"]').nth(3); // after users, storage, egress
    await hour0.fill("42");

    await page.getByRole("button", { name: /Apply & Recalculate/i }).click();
    await expect(page.getByText(/Workload updated across Dashboard/i)).toBeVisible();

    // Navigate to Recommendation
    await page.getByRole("button", { name: /Recommendation/i }).click();
    await expect(page).toHaveURL(/\/recommendation/);
    await expect(page.getByText("Recommended Service Model")).toBeVisible();
    await expect(page.getByText("Recommended Deployment Model")).toBeVisible();

    // Navigate to Cost Comparison & trigger PDF download
    await page.goto("/cost-comparison", { waitUntil: "domcontentloaded" });
    await expect(page.getByText("All 5 Deployment Options")).toBeVisible();
    await expect(page.getByText("On-Premise vs Cloud Break-Even")).toBeVisible();
    await expect(page.getByText("Mixed Reserved + On-Demand IaaS Plan")).toBeVisible();

    const [download] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("button", { name: /PDF Report/i }).click(),
    ]);
    expect(download.suggestedFilename()).toContain("cloudwise-report.pdf");
  });

  test("elasticity simulator: surge multiplier and scheduled pre-scaling", async ({
    page,
  }) => {
    await page.goto("/simulator", { waitUntil: "domcontentloaded" });
    await expect(page.getByText("24-Hour Elasticity Simulator")).toBeVisible();

    const slider = page.locator('input[type="range"]');
    await slider.fill("2");
    await expect(page.getByText(/2\.00× • Peak:/i)).toBeVisible();

    await page.getByRole("button", { name: "Pre-scale (Theoretical)" }).click();
    await expect(
      page.getByText(/Scheduled capacity tracks predicted demand/i),
    ).toBeVisible();

    await page.getByRole("button", { name: "Reset" }).click();
    await expect(page.getByText(/1\.00× • Peak:/i)).toBeVisible();
  });

  test("API docs live checks and security boundary checks", async ({
    page,
    request,
  }) => {
    await page.goto("/api-docs", { waitUntil: "domcontentloaded" });
    await page.getByRole("button", { name: /Run Live Check/i }).click();
    await expect(page.getByText(/"problem": 2/)).toBeVisible();

    // Security: open-redirect protection on /auth/callback
    const cbRes = await request.get("/auth/callback?next=//evil.com", {
      maxRedirects: 0,
    });
    expect(cbRes.status()).toBe(307);
    expect(cbRes.headers()["location"]).toContain("/account?error=oauth_callback_failed");

    // Security: invalid UUID, malformed JSON, unauthenticated scenarios
    const badId = await request.get("/api/scenarios/not-a-uuid");
    expect(badId.status()).toBe(400);

    const badJson = await request.post("/api/estimate", {
      data: "{bad",
      headers: { "Content-Type": "application/json" },
    });
    expect(badJson.status()).toBe(400);

    const unauth = await request.get("/api/scenarios");
    expect(unauth.status()).toBe(401);
  });

  test("responsive viewports: zero horizontal overflow on desktop, tablet, mobile", async ({
    page,
  }) => {
    const viewports = [
      { name: "desktop", width: 1440, height: 900 },
      { name: "tablet", width: 900, height: 1024 },
      { name: "mobile", width: 390, height: 844 },
      { name: "small-mobile", width: 320, height: 700 },
    ];

    for (const vp of viewports) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      for (const route of ["/", "/dashboard", "/workload", "/cost-comparison", "/simulator", "/account"]) {
        await page.goto(route, { waitUntil: "domcontentloaded" });
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth + 1,
        );
        expect(overflow, `${vp.name} overflow on ${route}`).toBe(false);
      }
    }
  });
});
