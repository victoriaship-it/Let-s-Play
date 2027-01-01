import { expect, test } from "@playwright/test";

const big = /\/(voice|products)\//;

test("the games open offline before the voices and photos have arrived", async ({
  page,
  context,
}) => {
  // The big files never come, like on a slow connection.
  await context.route(big, () => {});
  await page.goto("/games");
  const line = page.getByRole("status");
  await expect(line).toContainText("The games are saved", { timeout: 15_000 });
  await context.unroute(big);
  await context.setOffline(true);
  await page.goto("/");
  await page.getByRole("link", { name: "Start playing" }).first().click();
  await expect(page.getByRole("heading", { name: "Pick a game" })).toBeVisible();
  await page.goto("/games/ludo/play");
  await expect(page.getByRole("heading", { name: "How many of you are playing?" })).toBeVisible();
});

test("saving carries on after the connection was lost", async ({ page, context }) => {
  let broken = true;
  await context.route(big, (route) => (broken ? route.abort() : route.continue()));
  await page.goto("/games");
  const line = page.getByRole("status");
  await expect(line).toContainText("The games are saved", { timeout: 15_000 });
  broken = false;
  await page.reload();
  await expect(line).toContainText("Everything is saved", { timeout: 20_000 });
});

test("a signal without data does not stop anybody", async ({ page, context }) => {
  await page.goto("/");
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  // Requests leave, and no answer ever comes.
  await context.route("**/*", () => {});
  await page.getByRole("link", { name: "Start playing" }).first().click();
  await expect(page.getByRole("heading", { name: "Pick a game" })).toBeVisible({ timeout: 6000 });
  await page.getByRole("button", { name: "Board and cards" }).click();
  await page.getByRole("link", { name: "Play Ludo" }).click();
  await expect(page.getByRole("heading", { name: "How many of you are playing?" })).toBeVisible({
    timeout: 6000,
  });
});
