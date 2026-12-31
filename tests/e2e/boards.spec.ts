import { expect, test, type Page } from "@playwright/test";
import { BOARD_IDS } from "../../src/core/types";

const button = (page: Page, name: string | RegExp) =>
  page.getByRole("button", { name, exact: typeof name === "string" });

async function open(page: Page, game: string, how: string) {
  await page.goto(`/games/${game}/play`);
  await button(page, how).click();
  await button(page, "Start the game").click();
}

for (const game of BOARD_IDS) {
  test(`${game} can be played alone against a character`, async ({ page }) => {
    await open(page, game, "Just me");
    const seats = page.getByRole("list", { name: "At the table" }).getByRole("listitem");
    await expect(seats).toHaveCount(2);
    await expect(seats.first()).toContainText("You");
    const other = await seats.nth(1).innerText();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
    ).toBeLessThanOrEqual(0);

    // The table is still there after a refresh.
    await page.reload();
    await expect(seats.nth(1)).toContainText(other.split("\n")[0]!);

    await button(page, "End this game").click();
    await button(page, "Yes, end it").click();
    await expect(page.getByRole("heading", { name: "How many of you are playing?" })).toBeVisible();
  });
}

test("the names of tonight's players are already filled in", async ({ page }) => {
  await page.goto("/players");
  for (const name of ["Ada", "Femi"]) {
    await page.getByLabel("Player name").fill(name);
    await button(page, "Add").click();
  }
  await page.goto("/games/ludo/play");
  await button(page, "3").click();
  await expect(page.getByLabel("Name of player 1")).toHaveValue("Ada");
  await expect(page.getByLabel("Name of player 2")).toHaveValue("Femi");
  await page.getByLabel("Name of player 3").fill("ada");
  await button(page, "Start the game").click();
  await expect(page.getByRole("list", { name: "At the table" })).toContainText("ada 2");
});

for (const [game, how] of [
  ["snakes-and-ladders", "2"],
  ["ludo", "Just me"],
] as const) {
  test(`${game} goes all the way to a winner`, async ({ page }) => {
    test.setTimeout(90_000);
    await page.clock.install();
    await page.goto(`/games/${game}/play`);
    await button(page, how).click();
    if (game === "ludo") await button(page, "2 pieces, quicker").click();
    await button(page, "Start the game").click();
    const roll = button(page, "Roll the die");
    const piece = page.getByRole("button", { name: /^(Move piece|Bring a piece)/ }).first();
    const again = button(page, "Play again");
    for (let i = 0; i < 1500 && !(await again.isVisible()); i++) {
      if (await roll.isVisible()) await roll.click();
      else if (await piece.isVisible()) await piece.press("Enter");
      await page.clock.runFor(700);
    }
    await expect(page.getByRole("heading", { name: /wins?!$/ })).toBeVisible();
    await expect(page.getByRole("complementary", { name: "Auntie" })).toBeVisible();
    await expect(page.getByRole("list", { name: "Games won" })).toContainText("1 won");
    await again.click();
    await expect(page.getByRole("list", { name: "At the table" })).toBeVisible();
  });
}

test("ayo shares the seeds, then the character answers", async ({ page }) => {
  await open(page, "ayo", "Just me");
  await button(page, "Your hole 3: 4 seeds").click();
  await expect(button(page, "Your hole 3: 0 seeds")).toBeVisible();
  await expect(button(page, "Your hole 4: 5 seeds")).toBeVisible();
  // It is your turn again when one of your holes can be tapped.
  await expect(button(page, /^Your hole 5:/)).toBeEnabled({ timeout: 15_000 });
});

test("last card never shows a hand to the wrong person", async ({ page }) => {
  await open(page, "last-card", "2");
  const hand = page.getByTestId("hand");
  await expect(hand).toHaveCount(0);
  await button(page, /^I'm Player 1/).click();
  await expect(hand.getByRole("button")).toHaveCount(5);
  await page.reload();
  await expect(hand).toHaveCount(0);

  await button(page, /^I'm Player 1/).click();
  await button(page, "Go to market").click();
  // They see the card they picked, and only then the phone moves on.
  await expect(hand.getByRole("button")).toHaveCount(1);
  await button(page, "Hide my cards").click();
  await expect(hand).toHaveCount(0);
  await expect(button(page, /^I'm Player 2/)).toBeVisible();
  await expect(page.getByRole("list", { name: "At the table" })).toContainText("6 cards");
});
