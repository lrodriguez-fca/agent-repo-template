import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";

const wcagTags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

async function advance(page: Page, ms: number) {
  const now = await page.evaluate(() => Date.now());
  await page.clock.setFixedTime(now + ms);
}

async function expectVisibleFocus(target: Locator) {
  await expect(target).toBeFocused();
  expect(await target.evaluate((el) => {
    const style = getComputedStyle(el);
    return el.matches(":focus-visible") && style.outlineStyle !== "none" && parseFloat(style.outlineWidth) >= 3;
  })).toBe(true);
}

for (const [theme, background] of [["Light", "rgb(255, 255, 255)"], ["Dark", "rgb(18, 18, 18)"]]) {
  for (const width of [320, 1280]) {
    test(`spec 11 AT-006: ${theme} at ${width}px has accessible countdown states without layout changes`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.clock.setFixedTime(new Date("2024-12-10T08:00:00Z"));
      await page.goto("/");
      await page.getByRole("radio", { name: theme }).check();
      const time = page.getByTestId("time");
      const timer = page.getByRole("region", { name: "Timer" });
      const elements = page.locator(".session, .time, .count, .controls, .message, fieldset");
      const rectangles = () => elements.evaluateAll((els) => els.map((el) => {
        const { x, y, width, height } = el.getBoundingClientRect();
        return { x, y, width, height };
      }));
      const verify = async (value: string, tone: string) => {
        await expect(time).toHaveText(`Time remaining: ${value}`);
        await expect(time).toHaveClass(tone);
        const snapshot = await timer.ariaSnapshot();
        expect(snapshot).toContain(`Time remaining: ${value}`);
        expect(snapshot).toContain('text: "Session:"');
        expect(snapshot).toContain("strong: Focus");
        expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe(background);
        expect((await new AxeBuilder({ page }).withTags(wcagTags).analyze()).violations).toEqual([]);
      };
      const contrast = () => time.evaluate((el) => {
        const luminance = (color: string) => {
          const channels = color.match(/\d+/g)!.slice(0, 3).map(Number).map((value) => {
            const channel = value / 255;
            return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
          });
          return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
        };
        const foreground = luminance(getComputedStyle(el).color);
        const background = luminance(getComputedStyle(document.body).backgroundColor);
        return (Math.max(foreground, background) + 0.05) / (Math.min(foreground, background) + 0.05);
      });

      await page.getByRole("button", { name: "Start" }).click();
      await advance(page, 19 * 60_000 + 59_000);
      await verify("05:01", "time");
      const beforeWarning = await rectangles();
      await advance(page, 1_000);
      await verify("05:00", "time time-warning");
      expect(await rectangles()).toEqual(beforeWarning);
      const warning = await contrast();
      expect(warning).toBeGreaterThanOrEqual(4.5);

      await advance(page, 3 * 60_000 + 44_000);
      await verify("01:16", "time time-warning");
      const beforeCritical = await rectangles();
      await advance(page, 1_000);
      await verify("01:15", "time time-critical");
      expect(await rectangles()).toEqual(beforeCritical);
      const critical = await contrast();
      expect(critical).toBeGreaterThanOrEqual(4.5);
      console.log(`${theme} ${width}px contrast: warning ${warning.toFixed(3)}:1, critical ${critical.toFixed(3)}:1`);
    });
  }

  test(`spec 11 REQ-001/002: ${theme} keyboard focus and names survive countdown changes`, async ({ page }) => {
    await page.clock.setFixedTime(new Date("2024-12-10T08:00:00Z"));
    await page.addInitScript((mode) => localStorage.setItem("pomodoro.theme", mode), theme.toLowerCase());
    await page.goto("/");
    await page.keyboard.press("Tab");
    const start = page.getByRole("button", { name: "Start" });
    await expectVisibleFocus(start);
    await page.keyboard.press("Enter");
    const pause = page.getByRole("button", { name: "Pause" });
    await expectVisibleFocus(pause);
    await advance(page, 20 * 60_000);
    await expect(page.getByTestId("time")).toHaveClass("time time-warning");
    await expect(pause).toBeFocused();
    await advance(page, 3 * 60_000 + 45_000);
    await expect(page.getByTestId("time")).toHaveClass("time time-critical");
    await expect(pause).toBeFocused();
    await page.keyboard.press("Space");
    await expect(start).toBeFocused();
    await expect(page.getByTestId("time")).toHaveClass("time time-critical");

    const focusOrder = [
      page.getByRole("button", { name: "Reset" }),
      page.getByRole("textbox", { name: "Focus duration (minutes)" }),
      page.getByRole("textbox", { name: "Short break duration (minutes)" }),
      page.getByRole("textbox", { name: "Long break duration (minutes)" }),
      page.getByRole("textbox", { name: "Focus sessions before a long break" }),
      page.getByRole("radio", { name: theme }),
      page.getByRole("checkbox", { name: /Enable system notifications/ }),
      page.getByRole("checkbox", { name: "Play a sound when a session ends" }),
    ];
    for (const target of focusOrder) {
      await page.keyboard.press("Tab");
      await expectVisibleFocus(target);
      if (target === focusOrder[5]) {
        await page.keyboard.press(theme === "Light" ? "ArrowRight" : "ArrowLeft");
        const other = page.getByRole("radio", { name: theme === "Light" ? "Dark" : "Light" });
        await expect(other).toBeChecked();
        await expectVisibleFocus(other);
        await page.keyboard.press(theme === "Light" ? "ArrowLeft" : "ArrowRight");
        await expect(target).toBeChecked();
        await expectVisibleFocus(target);
      }
    }
  });
}
