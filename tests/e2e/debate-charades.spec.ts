import { expect, test, type Page } from "@playwright/test";
import { fillWithNumbers } from "./players";

const button = (page: Page, name: string | RegExp) => page.getByRole("button", { name });

async function open(page: Page, count: number, game: string) {
  await fillWithNumbers(page, count);
  await expect(page.getByRole("list", { name: "Players" }).getByRole("listitem")).toHaveCount(
    count,
  );
  await page.goto(`/games/${game}/play`);
}

test("a full debate with rebuttals, then points for the winning side", async ({ page }) => {
  await open(page, 5, "debate-arena");
  await expect(page.getByText("3 people vote")).toBeVisible();
  await page.getByText("Teams of 2").click();
  await expect(page.getByText("1 person votes")).toBeVisible();
  await button(page, "Pick a topic and sides").click();

  const topic = page.getByTestId("topic");
  const first = await topic.innerText();
  await button(page, "Skip this topic").click();
  await button(page, "Yes, new topic").click();
  await expect(topic).not.toHaveText(first);

  await button(page, "Start preparing").click();
  await button(page, /you're up$/).click();
  for (const next of ["Next: Against", "Next: For", "Next: Against", "Time to vote"]) {
    await page.getByRole("button", { name: "Start", exact: true }).click();
    await button(page, next).click();
  }
  await button(page, /^For wins/).click();
  await expect(page.getByRole("heading", { name: "For wins!" })).toBeVisible();
  await expect(page.getByTestId("winner-confetti").locator("span")).not.toHaveCount(0);
  await page.reload();
  await button(page, "See the scores").click();
  await expect(page.getByRole("list", { name: "Ranking" }).getByText("2 pts")).toHaveCount(2);
});

test("a debate can end in a tie, without rebuttals", async ({ page }) => {
  await open(page, 3, "debate-arena");
  await expect(page.getByLabel("Teams of 2 (needs 5 players)")).toBeDisabled();
  await page.getByText("More options").click();
  await page.getByRole("group", { name: "Rebuttals" }).getByText("Off").click();
  await button(page, "Pick a topic and sides").click();
  await button(page, "Start preparing").click();
  await button(page, /you're up$/).click();
  await button(page, "Next: Against").click();
  await button(page, "Time to vote").click();
  await button(page, "It's a tie").click();
  await expect(page.getByRole("list", { name: "Points this round" }).getByText("+1")).toHaveCount(
    2,
  );
});

const currentPrompt = (page: Page) =>
  page.evaluate(
    () =>
      JSON.parse(localStorage.getItem("lets-play:night")!).state.currentGame.state.prompt as string,
  );

test("a full game of charades, with a corrected tap and words that show at once", async ({
  page,
}) => {
  await page.clock.install();
  await open(page, 4, "charades");
  await page.getByText("More options").click();
  await page
    .getByRole("group", { name: "Turns for each team" })
    .getByText("1", { exact: true })
    .click();
  await button(page, "Start with these teams").click();

  await button(page, "Start the clock").click();
  const first = await currentPrompt(page);
  await expect(page.getByTestId("word")).toContainText(first);

  // The next word is there straight after a tap, and an arrow key does the same.
  await button(page, "✓ Correct").click();
  const second = await currentPrompt(page);
  expect(second).not.toBe(first);
  await expect(page.getByTestId("word")).toContainText(second);
  await expect(page.getByTestId("word")).toContainText("Word 2");
  await page.keyboard.press("ArrowLeft");
  await expect(page.getByTestId("word")).toContainText("Word 3");
  await expect(page.getByText("1 correct")).toBeVisible();

  await page.clock.runFor(61_000);
  await expect(page.getByRole("heading", { name: "Time up!" })).toBeVisible();
  const boxes = page.getByRole("main").getByRole("checkbox");
  await expect(boxes).toHaveCount(3);
  await boxes.nth(1).check();
  await expect(page.getByText("Team 1 got 2.")).toBeVisible();
  await button(page, "Next team").click();

  await expect(
    page.getByRole("list", { name: "Team scores" }).getByText("2 correct"),
  ).toBeVisible();
  await button(page, "Start the clock").click();
  await page.clock.runFor(61_000);
  await button(page, "Finish the game").click();
  await expect(page.getByRole("list", { name: "Points this round" }).getByText("+2")).toHaveCount(
    2,
  );
});

test("every button for a turn is on screen without scrolling", async ({ page }, info) => {
  await page.setViewportSize(
    info.project.name === "phone" ? { width: 360, height: 640 } : { width: 1280, height: 720 },
  );
  await open(page, 4, "charades");
  await button(page, "Start with these teams").click();
  await button(page, "Start the clock").click();
  await expect(page.getByTestId("word")).toBeVisible();
  const height = page.viewportSize()!.height;
  const box = async (name: string) => (await button(page, name).boundingBox())!;
  const [correct, skip] = [await box("✓ Correct"), await box("Skip")];
  const word = (await page.getByTestId("word").boundingBox())!;
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  expect(correct.y + correct.height).toBeLessThanOrEqual(height);
  expect(skip.y + skip.height).toBeLessThanOrEqual(height);
  expect(word.y + word.height).toBeLessThanOrEqual(correct.y);
});

test("each step of a debate opens at the top", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 480 });
  await open(page, 3, "debate-arena");
  for (const name of ["Pick a topic and sides", "Start preparing", /you're up$/, "Next: Against"]) {
    await button(page, name).click();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  }
});

test("charades teams can be edited, but not left with one person", async ({ page }) => {
  await open(page, 5, "charades");
  const moveOut = () =>
    page
      .getByRole("region", { name: "Team 2" })
      .getByRole("combobox")
      .first()
      .selectOption({ label: "Team 1" });
  await moveOut();
  await expect(page.getByText("Every team needs at least 2 people.")).toBeVisible();
  await expect(button(page, "Start with these teams")).toBeDisabled();
  await button(page, "Shuffle the teams").click();
  await expect(button(page, "Start with these teams")).toBeEnabled();
});
