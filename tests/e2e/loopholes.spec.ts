import { expect, test, type Page } from "@playwright/test";
import { fillWithNumbers } from "./players";

const button = (page: Page, name: string | RegExp) => page.getByRole("button", { name });
const heading = (page: Page) => page.getByRole("heading", { level: 1 });
const saved = (page: Page) =>
  page.evaluate(() => JSON.parse(localStorage.getItem("lets-play:night")!).state);
const leave = (page: Page) =>
  page.getByRole("link", { name: "Back to all games" }).filter({ visible: true }).last().click();

async function open(page: Page, count: number, game: string) {
  await fillWithNumbers(page, count);
  await page.goto(`/games/${game}/play`);
}

async function remove(page: Page, name: string, game: string) {
  await page.goto("/players");
  await button(page, `Remove ${name}`).click();
  await page.goto(`/games/${game}/play`);
}

test("starting another game keeps the unfinished one", async ({ page }) => {
  await open(page, 4, "family-meeting");
  await button(page, "Set the order").click();
  await button(page, /^Start with/).click();
  await button(page, "Start preparing").click();
  await button(page, "I can explain").click();
  await button(page, "The family will now decide").click();
  await button(page, "Not guilty").click();
  await page.goto("/games/impostor/play");
  await button(page, "Deal the roles").click();
  await expect(heading(page)).toHaveText(/^Pass to/);

  await page.goto("/games/family-meeting/play");
  await expect(heading(page)).toHaveText("Not guilty!");
  await expect(page.getByText("+2")).toBeVisible();
  await page.goto("/games/impostor/play");
  await expect(heading(page)).toHaveText(/^Pass to/);
});

test("two tabs do not wipe each other's points", async ({ page, context }) => {
  await fillWithNumbers(page, 3);
  await page.goto("/leaderboard");
  const other = await context.newPage();
  await other.goto("/leaderboard");
  for (const [tab, name] of [
    [page, "Player 1"],
    [other, "Player 2"],
    [page, "Player 3"],
  ] as const) {
    await button(tab, "Correct a score").click();
    await button(tab, `Give 1 to ${name}`).click();
    await button(tab, "Done").click();
    await expect.poll(async () => (await saved(page)).scoreEvents.length).toBeGreaterThan(0);
    await tab.waitForTimeout(200);
  }
  expect((await saved(page)).scoreEvents).toHaveLength(3);
});

test("leaving or refreshing never gives anybody a fresh clock", async ({ page }) => {
  await page.clock.install();
  await open(page, 4, "powerpoint-party");
  await button(page, "Set the order").click();
  await button(page, /^Start with/).click();
  await button(page, "I'll take it").click();
  await page.clock.runFor(20_000);
  await expect(page.getByRole("timer")).toHaveText("0:40");

  // Skipping always works, but it uses the swap and the clock carries on.
  await button(page, "Skip this topic").click();
  await button(page, "Yes, new topic").click();
  await expect(button(page, "You have used your swap")).toBeDisabled();
  await button(page, "I'll take it").click();
  await expect(page.getByRole("timer")).toHaveText("0:40");
  await button(page, "Skip this topic").click();
  await expect(page.getByText(/Does everybody agree/)).toBeVisible();
  await button(page, "No, carry on").click();

  await button(page, "Start presenting").click();
  await page.clock.runFor(30_000);
  await expect(page.getByRole("timer")).toHaveText("1:30");
  await page.reload();
  await expect(page.getByRole("timer")).toHaveText(/1:(30|2\d)/);
  await leave(page);
  await expect(page.getByRole("heading", { name: "Pick a game" })).toBeVisible();
  await page.clock.runFor(200_000);
  await page.getByRole("link", { name: "Play PowerPoint Party" }).click();
  await expect(page.getByRole("timer")).toHaveText(/1:(30|2\d)/);
});

test("the Charades word cannot be read while the clock is stopped", async ({ page }) => {
  await open(page, 4, "charades");
  await button(page, "Start with these teams").click();
  await button(page, "Start the clock").click();
  await expect(page.getByTestId("word")).toBeVisible();
  await button(page, "Pause").click();
  await expect(page.getByTestId("word")).toHaveCount(0);
  await expect(page.getByText("The clock is stopped, so the word is hidden.")).toBeVisible();
  await button(page, "Resume").click();
  await expect(page.getByTestId("word")).toBeVisible();
});

test("somebody who leaves loses their turn, and a tiny group cannot carry on", async ({ page }) => {
  await open(page, 4, "pitch-me");
  await button(page, "Set the order").click();
  const { currentGame, players } = await saved(page);
  const nameOf = (id: string) => players.find((p: { id: string }) => p.id === id).name as string;
  const [first, second] = currentGame.state.order.map(nameOf);
  await remove(page, first, "pitch-me");
  await expect(button(page, `Start with ${second}`)).toBeVisible();
  await remove(page, second, "pitch-me");
  await expect(heading(page)).toHaveText("Not enough players");
  await page.getByLabel("Player name").fill("Ngozi");
  await button(page, "Add").click();
  await expect(button(page, /^Start with/)).toBeVisible();
});

test("Impostor and Debate Arena recover when somebody leaves", async ({ page }) => {
  await open(page, 7, "impostor");
  await page.getByRole("group", { name: "Impostors" }).getByText("2", { exact: true }).click();
  await button(page, "Deal the roles").click();
  await remove(page, "Player 7", "impostor");
  await expect(heading(page)).toHaveText("Player 7 left the game");
  await button(page, "Deal again").click();
  await expect(heading(page)).toHaveText(/^Pass to/);
  expect((await saved(page)).currentGame.state.impostorIds).toHaveLength(1);

  await page.goto("/games/debate-arena/play");
  await page.getByText("Teams of 2").click();
  await button(page, "Pick a topic and sides").click();
  await remove(page, "Player 6", "debate-arena");
  await remove(page, "Player 5", "debate-arena");
  await button(page, "Pick new people and sides").click();
  await expect(heading(page)).toHaveText("The matter is");
  expect((await saved(page)).currentGame.state.sides.for).toHaveLength(1);
});

test("a numbered newcomer does not get the points of somebody who left", async ({ page }) => {
  await fillWithNumbers(page, 4);
  await page.goto("/leaderboard");
  await button(page, "Correct a score").click();
  await button(page, "Give 1 to Player 2").click();
  await page.goto("/players");
  await button(page, "Remove Player 2").click();
  await button(page, "Fill with numbers").click();
  const list = page.getByRole("list", { name: "Players" });
  await expect(list.getByText("Player 7", { exact: true })).toBeVisible();
  await expect(list.getByText("Player 2", { exact: true })).toHaveCount(0);
});
