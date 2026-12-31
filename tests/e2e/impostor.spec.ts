import { expect, test, type Page } from "@playwright/test";
import { fillWithNumbers } from "./players";

type Saved = {
  impostorIds: string[];
  secret: { word: string };
  playerIds: string[];
};

/** Reads the saved round, so the test knows the answer that the screen must hide. */
const savedRound = (page: Page) =>
  page.evaluate(() => {
    const { state } = JSON.parse(localStorage.getItem("lets-play:night")!);
    const round = state.currentGame.state as Saved;
    const nameOf = (id: string) =>
      state.players.find((p: { id: string; name: string }) => p.id === id).name as string;
    return {
      word: round.secret.word,
      impostors: round.impostorIds.map(nameOf),
      players: round.playerIds.map(nameOf),
    };
  });

async function startWith(page: Page, count: number) {
  await fillWithNumbers(page, count);
  await expect(page.getByRole("list", { name: "Players" }).getByRole("listitem")).toHaveCount(count);
  await page.goto("/games/impostor/play");
  await page.getByRole("button", { name: "Deal the roles" }).click();
}

/** Passes the device round, and checks who sees what. */
async function dealToEveryone(page: Page) {
  const { word, impostors, players } = await savedRound(page);
  for (const name of players) {
    await expect(page.getByRole("heading", { name: `Pass to ${name}`, exact: true })).toBeVisible();
    const main = page.getByRole("main");
    await expect(main).not.toContainText(word);
    await expect(main).not.toContainText("You are the impostor");

    await page.getByRole("button", { name: `I'm ${name}, show me`, exact: true }).click();
    if (impostors.includes(name)) {
      await expect(main).toContainText("You are the impostor");
      await expect(main).not.toContainText(word);
    } else {
      await expect(main).toContainText(word);
    }
    await page.getByRole("button", { name: /next person|Everyone is ready/ }).click();
  }
  return { word, impostors, players };
}

async function goToVote(page: Page) {
  await page.getByRole("button", { name: "Everyone has given a clue" }).click();
  await page.getByRole("button", { name: "Start", exact: true }).click();
  await expect(page.getByRole("timer")).toHaveText("2:59");
  await page.getByRole("button", { name: "Time to vote" }).click();
}

const vote = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true }).click();

test("a caught impostor guesses the word, and refreshing never adds points twice", async ({ page }) => {
  await startWith(page, 4);
  const { word, impostors } = await dealToEveryone(page);
  await goToVote(page);
  await vote(page, impostors[0]!);
  await page.getByRole("button", { name: "Reveal the truth" }).click();

  await expect(page.getByRole("heading", { name: `You caught ${impostors[0]}!` })).toBeVisible();
  await expect(page.getByRole("main")).not.toContainText(word);
  await page.getByRole("button", { name: "They have guessed, show the word" }).click();
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Give the points" }).click();
  await expect(page.getByRole("heading", { name: "Caught!" })).toBeVisible();

  await page.reload();
  await expect(page.getByRole("heading", { name: "Caught!" })).toBeVisible();
  await page.getByRole("button", { name: "See the scores" }).click();
  await expect(page.getByRole("list", { name: "Ranking" }).getByText("1 pt")).toHaveCount(4);
});

test("a refresh in the middle of a secret goes back to passing the device", async ({ page }) => {
  await startWith(page, 4);
  const { word, players } = await savedRound(page);
  await page.getByRole("button", { name: `I'm ${players[0]}` }).click();
  await expect(page.getByTestId("secret")).toBeVisible();
  await page.reload();
  await expect(page.getByRole("heading", { name: `Pass to ${players[0]}` })).toBeVisible();
  await expect(page.getByRole("main")).not.toContainText(word);
  // Locking the phone, or going to another app, hides it too.
  await page.getByRole("button", { name: `I'm ${players[0]}` }).click();
  await expect(page.getByTestId("secret")).toBeVisible();
  await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
  await expect(page.getByRole("heading", { name: `Pass to ${players[0]}` })).toBeVisible();
  // A quick double tap cannot skip past the secret.
  await page.getByRole("button", { name: `I'm ${players[0]}` }).dblclick();
  await expect(page.getByTestId("secret")).toBeVisible();
});

test("skipping a word asks first, then deals again from the start", async ({ page }) => {
  await startWith(page, 4);
  const before = await savedRound(page);
  await page.getByRole("button", { name: `I'm ${before.players[0]}` }).click();
  await page.getByRole("button", { name: "Skip this word" }).click();
  await page.getByRole("button", { name: "Yes, new word" }).click();
  await expect(page.getByRole("heading", { name: `Pass to ${before.players[0]}` })).toBeVisible();
  expect((await savedRound(page)).word).not.toBe(before.word);

  await page.getByRole("button", { name: "End round" }).click();
  await page.getByRole("button", { name: "Yes, end it" }).click();
  await expect(page.getByRole("heading", { name: "Pick a game" })).toBeVisible();
});

test("ten players get two impostors, and a repeated tie lets one escape", async ({ page }) => {
  test.slow();
  await startWith(page, 10);
  const { impostors } = await dealToEveryone(page);
  expect(impostors).toHaveLength(2);
  await goToVote(page);
  await expect(page.getByRole("button", { name: "Reveal the truth" })).toBeDisabled();
  await page.getByRole("button", { name: "It's a tie" }).click();
  await vote(page, impostors[0]!);
  await page.getByRole("button", { name: "Reveal the truth" }).click();
  await page.getByRole("button", { name: "They have guessed, show the word" }).click();
  await page.getByRole("button", { name: "Give the points" }).click();

  await expect(page.getByRole("heading", { name: `${impostors[1]} fooled you` })).toBeVisible();
  const points = page.getByRole("list", { name: "Points this round" });
  await expect(points.getByText("+2")).toHaveCount(1);
  await expect(points.getByText("+1")).toHaveCount(8);
});
