import { expect, test, type Page } from "@playwright/test";

// Advance the wall clock without executing thousands of interval callbacks,
// then allow the timer's next 250 ms tick to render the new remaining time.
async function advance(page: Page, ms: number) {
  await page.clock.fastForward(ms - 250);
  await page.clock.runFor(250);
}

test("spec 11 AT-001/002/003/004/005 (REQ-001, REQ-002, REQ-003, REQ-004): real session boundaries and transitions scale", async ({ page }) => {
  await page.clock.install();
  await page.goto("/");
  const time = page.getByTestId("time");
  const start = page.getByRole("button", { name: "Start" });
  const check = async (value: string, css: string) => {
    await expect(time).toHaveText(`Time remaining: ${value}`);
    await expect(time).toHaveAttribute("class", css);
  };

  await check("25:00", "time");
  await start.click();
  await advance(page, 19 * 60_000 + 59_000);
  await check("05:01", "time");
  await advance(page, 1_000);
  await check("05:00", "time time-warning");
  await advance(page, 3 * 60_000 + 44_000);
  await check("01:16", "time time-warning");
  await advance(page, 1_000);
  await check("01:15", "time time-critical");
  await advance(page, 74_000);
  await check("00:01", "time time-critical");
  await advance(page, 1_000);
  await expect(page.locator(".session strong")).toHaveText("Short break");
  await check("05:00", "time");

  await start.click();
  await advance(page, 3 * 60_000 + 59_000);
  await check("01:01", "time");
  await advance(page, 1_000);
  await check("01:00", "time time-warning");
  await advance(page, 44_000);
  await check("00:16", "time time-warning");
  await advance(page, 1_000);
  await check("00:15", "time time-critical");
  await advance(page, 14_000);
  await check("00:01", "time time-critical");
  await advance(page, 1_000);
  await expect(page.locator(".session strong")).toHaveText("Focus");
  await check("25:00", "time");
});

test("spec 11 AT-001/002/004/005 (REQ-001, REQ-002, REQ-003, REQ-004): settings, paused red, reset and new session", async ({ page }) => {
  await page.clock.install();
  await page.goto("/");
  const time = page.getByTestId("time");
  const start = page.getByRole("button", { name: "Start" });
  await start.click();
  await advance(page, 20 * 60_000);
  await expect(time).toHaveText("Time remaining: 05:00");
  await expect(time).toHaveClass("time time-warning");
  await page.getByLabel("Focus duration (minutes)").fill("10");
  await page.getByLabel("Short break duration (minutes)").fill("2");
  await advance(page, 3 * 60_000 + 45_000);
  await expect(time).toHaveText("Time remaining: 01:15");
  await expect(time).toHaveClass("time time-critical");

  await page.getByRole("button", { name: "Pause" }).click();
  await page.getByLabel("Focus duration (minutes)").fill("1");
  await advance(page, 5_000);
  await expect(time).toHaveText("Time remaining: 01:15");
  await expect(time).toHaveClass("time time-critical");
  await page.getByRole("button", { name: "Reset" }).click();
  await expect(time).toHaveText("Time remaining: 01:00");
  await expect(time).toHaveClass("time");

  await start.click();
  await advance(page, 48_000);
  await expect(time).toHaveText("Time remaining: 00:12");
  await expect(time).toHaveClass("time time-warning");
  await advance(page, 9_000);
  await expect(time).toHaveText("Time remaining: 00:03");
  await expect(time).toHaveClass("time time-critical");
  await advance(page, 3_000);
  await expect(page.locator(".session strong")).toHaveText("Short break");
  await expect(time).toHaveText("Time remaining: 02:00");
  await expect(time).toHaveClass("time");
  await start.click();
  await advance(page, 96_000);
  await expect(time).toHaveText("Time remaining: 00:24");
  await expect(time).toHaveClass("time time-warning");
});
