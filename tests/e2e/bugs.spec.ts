import { expect, test, type Page } from "@playwright/test";
import { fillWithNumbers } from "./players";

const button = (page: Page, name: string | RegExp) => page.getByRole("button", { name });
const spill = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - innerWidth);

test("a double tap never opens the next person's secret", async ({ page }) => {
  await fillWithNumbers(page, 4);
  await page.goto("/games/impostor/play");
  await button(page, "Deal the roles").click();
  await button(page, "I'm Player 1").click();
  await button(page, "Hide it, next person").dblclick();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Pass to Player 2");
  await expect(page.getByTestId("secret")).toHaveCount(0);
});

test("a new offence gets a fresh clock", async ({ page }) => {
  await page.clock.install();
  await fillWithNumbers(page, 4);
  await page.goto("/games/family-meeting/play");
  await button(page, "Set the order").click();
  await button(page, /^Start with/).click();
  await button(page, "Start preparing").click();
  await page.clock.runFor(31_000);
  await expect(page.getByRole("timer")).toHaveText("0:00");
  await button(page, "Skip this offence").click();
  await button(page, "Yes, new offence").click();
  await button(page, "Start preparing").click();
  await expect(page.getByRole("timer")).toHaveText(/0:(30|29)/);
});

test("long names and words never push a page sideways", async ({ page }, info) => {
  test.skip(info.project.name !== "phone");
  await page.setViewportSize({ width: 320, height: 560 });
  await page.goto("/players");
  for (const name of ["Oluwadamilolachristianah", "Chukwuemekannaogonnaya12", "Ada"]) {
    await page.getByLabel("Player name").fill(name);
    await page.getByRole("button", { name: "Add", exact: true }).click();
  }
  await page.goto("/games/debate-arena/play");
  await page.getByLabel("New topic").fill("x".repeat(120));
  await button(page, "Add").click();
  await expect(page.getByText("x".repeat(120))).toBeVisible();
  expect(await spill(page)).toBeLessThanOrEqual(0);
  for (const id of ["ludo", "snakes-and-ladders", "last-card"]) {
    await page.goto(`/games/${id}/play`);
    await page.getByLabel("Your name").fill("Oluwadamilolachristianah");
    await button(page, "3 characters").click();
    await button(page, "Start the game").click();
    await expect(page.getByRole("list", { name: "At the table" })).toBeVisible();
    for (let i = 0; i < 6; i++) {
      expect(await spill(page)).toBeLessThanOrEqual(0);
      const roll = button(page, /Roll the dice|Go to market/);
      // The button is not there on every turn, so this must not wait for it.
      if (await roll.isVisible()) await roll.click({ timeout: 1000 }).catch(() => {});
      await page.waitForTimeout(500);
    }
  }
});

test("the saved line is right after a forced refresh", async ({ page }) => {
  await page.goto("/games");
  const line = page.getByRole("status");
  await expect(line).toContainText("Everything is saved", { timeout: 20_000 });
  const session = await page.context().newCDPSession(page);
  await session.send("Page.reload", { ignoreCache: true });
  await expect(line).toContainText("Everything is saved", { timeout: 10_000 });
});
