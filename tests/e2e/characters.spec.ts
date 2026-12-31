import { expect, test, type Page } from "@playwright/test";
import { fillWithNumbers } from "./players";

const button = (page: Page, name: string | RegExp) => page.getByRole("button", { name });

test("the games page shows one kind of game at a time", async ({ page }) => {
  await page.goto("/games");
  await expect(button(page, "Act and guess")).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("link", { name: /^Play / })).toHaveCount(3);

  await button(page, "Talk your way out").click();
  await expect(button(page, "Act and guess")).toHaveAttribute("aria-pressed", "false");
  await expect(page.getByRole("link", { name: /^Play / })).toHaveCount(5);

  await button(page, "Board and cards").click();
  await expect(page.getByRole("link", { name: /^Play / })).toHaveCount(4);

  // Coming back from a game opens the group it belongs to.
  await button(page, "Talk your way out").click();
  await page.getByRole("link", { name: "Play Debate Arena" }).click();
  await expect(page.getByRole("heading", { name: "Who is playing?" })).toBeVisible();
  await page.goBack();
  await expect(page.getByRole("link", { name: "Play Debate Arena" })).toBeVisible();
});

test("a character can be changed, but two people never look the same", async ({ page }) => {
  // Always deals the same three characters, so nobody has the one that is picked here.
  await page.addInitScript(() => {
    Math.random = () => 0.999;
  });
  await fillWithNumbers(page, 3);
  const open = (name: string) => button(page, `Change ${name}'s character`).click();
  const dialog = page.getByRole("dialog");
  const pick = (name: string) => dialog.getByRole("button", { name, exact: true }).click();

  await open("Player 1");
  await pick("Dreadlocks");
  await pick("Yellow");
  await pick("Use this one");
  await expect(dialog).toHaveCount(0);
  await page.reload();
  await open("Player 1");
  await expect(dialog.getByRole("button", { name: "Dreadlocks" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);

  await open("Player 2");
  await pick("Dreadlocks");
  await expect(dialog.getByRole("button", { name: "Yellow", exact: true })).toBeDisabled();
});

test("the leader is on the podium and the order is still first to last", async ({ page }) => {
  await fillWithNumbers(page, 5);
  await page.goto("/leaderboard");
  const rows = page.getByRole("list", { name: "Ranking" }).getByRole("listitem");
  await expect(rows).toHaveCount(5);
  await button(page, "Correct a score").click();
  for (const [name, points] of [
    ["Player 4", 3],
    ["Player 2", 2],
    ["Player 5", 1],
  ] as const) {
    for (let i = 0; i < points; i++) await button(page, `Give 1 to ${name}`).click();
  }
  await button(page, "Done").click();
  await expect(rows).toContainText(["Player 4", "Player 2", "Player 5", "Player 1", "Player 3"]);
  const middle = (await rows.nth(0).boundingBox())!;
  const left = (await rows.nth(1).boundingBox())!;
  const right = (await rows.nth(2).boundingBox())!;
  expect(left.x).toBeLessThan(middle.x);
  expect(middle.x).toBeLessThan(right.x);
});
