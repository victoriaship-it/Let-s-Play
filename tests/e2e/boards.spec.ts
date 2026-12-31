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
    // The same rolls every time, because a few real games take very long.
    await page.addInitScript(() => {
      let seed = 7919;
      Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    });
    await page.clock.install();
    await page.goto(`/games/${game}/play`);
    await button(page, how).click();
    if (game === "ludo") await button(page, "2 pieces, quicker").click();
    await button(page, "Start the game").click();
    const roll = button(page, "Roll the dice");
    const piece = page.getByRole("button", { name: /^(Move piece|Bring a piece)/ }).first();
    const again = button(page, "Play again");
    for (let i = 0; i < 1500 && !(await again.isVisible()); i++) {
      if (await roll.isVisible()) await roll.click();
      else if (await piece.isVisible()) await piece.press("Enter");
      await page.clock.runFor(700);
    }
    await expect(page.getByRole("heading", { name: /wins?!$/ })).toBeVisible();
    await expect(page.getByRole("complementary", { name: "Auntie" })).toBeVisible();
    await expect(page.getByTestId("winner-confetti")).toBeAttached();
    await expect(page.getByRole("list", { name: "Games won" })).toContainText("1 won");
    await again.click();
    await expect(page.getByRole("list", { name: "At the table" })).toBeVisible();
  });
}

test("ludo has two dice, and nothing moves until you tap it", async ({ page }) => {
  await open(page, "ludo", "2");
  await expect(button(page, "Roll the dice")).toBeVisible();
  await page.evaluate(() => {
    const saved = JSON.parse(localStorage["lets-play:night"]);
    const { state } = saved.state.tables.ludo;
    // One piece is out, so each number has only one or two choices.
    Object.assign(state, {
      pieces: [
        [3, -1, -1, -1],
        [-1, -1, -1, -1],
      ],
      rolled: [4, 6],
      left: [4, 6],
    });
    localStorage["lets-play:night"] = JSON.stringify(saved);
  });
  await page.reload();
  const four = button(page, "Use the 4");
  const six = button(page, "Use the 6");
  await expect(four).toHaveAttribute("aria-pressed", "true");
  await expect(four).toBeInViewport({ ratio: 1 });
  await page.clock.install();
  await page.clock.runFor(5000);
  await expect(button(page, "Move piece 1")).toHaveCount(1);
  await expect(button(page, "Bring a piece out")).toHaveCount(0);

  await six.click();
  await expect(six).toHaveAttribute("aria-pressed", "true");
  await button(page, "Bring a piece out").press("Enter");
  await page.clock.runFor(1500);
  // The 6 is gone. Now two pieces can take the 4.
  await expect(six).toHaveCount(0);
  await expect(page.getByRole("button", { name: /^Move piece/ })).toHaveCount(2);
  await page.clock.runFor(5000);
  await button(page, "Move piece 2").press("Enter");
  await page.clock.runFor(1500);
  await expect(
    page.getByRole("list", { name: "At the table" }).getByRole("listitem").nth(1),
  ).toHaveAttribute("aria-current", "true");
});

for (const game of ["ludo", "snakes-and-ladders", "last-card"]) {
  test(`${game} can be played by one person and three characters`, async ({ page }) => {
    // Every roll is a 2, because a 6 would give somebody another turn.
    await page.addInitScript(() => {
      Math.random = () => 0.3;
    });
    await page.goto(`/games/${game}/play`);
    const characters = page.getByRole("group", { name: "Characters playing too" });
    const seats = page.getByRole("list", { name: "At the table" }).getByRole("listitem");
    const start = button(page, "Start the game");
    // Four people fill the table. Two people may leave the characters out, or bring them in.
    await button(page, "4").click();
    await expect(characters).toHaveCount(0);
    await button(page, "2").click();
    await expect(characters.getByRole("button", { pressed: true })).toHaveText("None");
    await button(page, "Just me").click();
    await button(page, "3 characters").click();
    await expect(
      page.getByRole("list", { name: "Who is playing" }).getByRole("listitem"),
    ).toHaveCount(4);
    await start.click();
    await expect(seats).toHaveCount(4);
    const names = await seats.allInnerTexts();
    expect(new Set(names.map((name) => name.split("\n")[0])).size).toBe(4);

    // Every character takes its turn, and then it is yours again.
    const you = seats.first();
    await expect(you).toHaveAttribute("aria-current", "true");
    if (game === "last-card") await button(page, "Go to market").click();
    else await button(page, "Roll the dice").click();
    await expect(seats.nth(1)).toHaveAttribute("aria-current", "true", { timeout: 15_000 });
    await expect(you).toHaveAttribute("aria-current", "true", { timeout: 25_000 });
  });
}

test("ayo is only ever for two", async ({ page }) => {
  await page.goto("/games/ayo/play");
  await expect(page.getByRole("group", { name: "Characters playing too" })).toHaveCount(0);
  await expect(
    page.getByRole("list", { name: "Who is playing" }).getByRole("listitem"),
  ).toHaveCount(2);
});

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

for (const remembers of [true, false]) {
  test(`last card: somebody who ${remembers ? "says it" : "forgets"}`, async ({ page }) => {
    await open(page, "last-card", "2");
    await expect(page.getByRole("list", { name: "At the table" })).toBeVisible();
    await page.evaluate(() => {
      const card = (shape: string, number: number) => ({ id: `${shape}-${number}`, shape, number });
      const saved = JSON.parse(localStorage["lets-play:night"]);
      const { state } = saved.state.tables["last-card"];
      state.hands = [
        [card("circle", 3), card("star", 4)],
        [card("cross", 3), card("cross", 7), card("cross", 10)],
      ];
      state.pile = [card("circle", 7)];
      state.market = [card("star", 1), card("star", 2), card("star", 3), card("star", 5)];
      // Like a game that was saved before this rule.
      delete state.calling;
      localStorage["lets-play:night"] = JSON.stringify(saved);
    });
    await page.reload();
    await page.clock.install();
    const hand = page.getByTestId("hand").getByRole("button");
    const say = button(page, "Last card!");
    await button(page, /^I'm Player 1/).click();
    await expect(hand).toHaveCount(2);
    await expect(button(page, "star 4")).toBeDisabled();
    await button(page, "circle 3").press("Enter");
    await expect(say).toBeInViewport({ ratio: 1 });
    // Player 2 can't see anything until Player 1 is done.
    await expect(button(page, /^I'm Player 2/)).toHaveCount(0);
    const list = page.getByRole("list", { name: "At the table" });
    if (remembers) {
      await say.click();
      await expect(list).toContainText("Last card!");
    } else {
      await page.clock.runFor(6500);
      await expect(page.getByRole("status")).toContainText("You picked these 2 cards");
      await expect(hand).toHaveCount(2);
      await button(page, "Hide my cards").click();
      await expect(list).toContainText("3 cards");
    }
    await expect(hand).toHaveCount(0);
    await expect(button(page, /^I'm Player 2/)).toBeVisible();
  });
}

for (const [id, name] of [
  ["ludo", "Ludo board"],
  ["snakes-and-ladders", "Snakes and Ladders board"],
] as const) {
  test(`the ${id} board is big, and the dice still fits under or beside it`, async ({ page }) => {
    // What is left of a common phone between the browser's own bars.
    if (page.viewportSize()!.width < 640) await page.setViewportSize({ width: 390, height: 664 });
    await page.goto(`/games/${id}/play`);
    await page.getByRole("button", { name: "4", exact: true }).click();
    await button(page, "Start the game").click();
    const board = page.locator(`main svg[aria-label^="${name}"]`);
    await expect(board).toBeInViewport({ ratio: 1 });
    await expect(button(page, "Roll the dice")).toBeInViewport({ ratio: 1 });
    const { width, height } = page.viewportSize()!;
    const box = (await board.boundingBox())!;
    const framed = (await page.getByTestId("framed-board").boundingBox())!;
    if (width < 640) {
      expect(framed.width).toBeGreaterThan(width * 0.92);
      expect(box.width).toBeGreaterThan(width * 0.89);
      // And nothing makes the page slide sideways.
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    } else expect(box.height).toBeGreaterThan(height * 0.75);
  });
}

for (const [end, motion] of [
  ["win", "no-preference"],
  ["win", "reduce"],
  ["draw", "no-preference"],
] as const) {
  test(`a ${end} with ${motion} motion gets the right confetti`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: motion });
    await open(page, "last-card", "2");
    await expect(page.getByRole("list", { name: "At the table" })).toBeVisible();
    await page.evaluate(
      (winner) => {
        const saved = JSON.parse(localStorage["lets-play:night"]);
        saved.state.tables["last-card"].state.winner = winner;
        localStorage["lets-play:night"] = JSON.stringify(saved);
      },
      end === "win" ? 0 : "draw",
    );
    await page.reload();
    const again = button(page, "Play again");
    const paper = page.getByTestId("winner-confetti");
    await expect(again).toBeVisible();
    if (end === "draw") return expect(paper).toHaveCount(0);
    if (motion === "reduce") return expect(paper.locator("span")).toHaveCount(0);
    await expect(paper.locator("span")).not.toHaveCount(0);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
    ).toBeLessThanOrEqual(0);
    await expect(paper.locator("span")).toHaveCount(0, { timeout: 8000 });
    // It never stops anybody from tapping, and it goes away with the screen.
    await again.click();
    await expect(paper).toHaveCount(0);
  });
}
