import { expect, test, type Page } from "@playwright/test";

const START_TEXT: Record<string, string> = {
  Impostor: "Deal the roles",
  "PowerPoint Party": "Set the order",
  "Debate Arena": "Pick a topic and sides",
  Charades: "Start with these teams",
};

async function addNames(page: Page, ...names: string[]) {
  for (const name of names) {
    await page.getByLabel("Player name").fill(name);
    await page.getByRole("button", { name: "Add", exact: true }).click();
    await expect(page.getByRole("list", { name: "Players" }).getByText(name)).toBeVisible();
  }
}

test("from the start screen to every game, and names survive a refresh", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Start playing" }).click();
  await addNames(page, "Ada", "Bayo", "Chi");

  await page.getByRole("link", { name: "Choose a game" }).click();
  await expect(page.getByText("Needs 1 more player")).toBeVisible();

  await page.getByRole("link", { name: "Players", exact: true }).click();
  await addNames(page, "Dami");
  await page.reload();
  await expect(page.getByText("Dami")).toBeVisible();

  for (const [game, hasSecrets] of [
    ["Impostor", true],
    ["PowerPoint Party", false],
    ["Debate Arena", false],
    ["Charades", true],
  ] as const) {
    await page.goto("/games");
    await page.getByRole("link", { name: `Choose ${game}` }).click();
    await expect(page.getByRole("heading", { name: game, level: 1 })).toBeVisible();
    await expect(page.getByText("Is this showing on a TV?")).toHaveCount(hasSecrets ? 1 : 0);
    await page.getByRole("main").getByRole("link", { name: /let's play$/i }).click();
    await expect(
      page.getByText(START_TEXT[game]!),
    ).toBeVisible();
  }
});

test("scores can be corrected, undone, kept through a refresh and cleared", async ({ page }) => {
  await page.goto("/players");
  await addNames(page, "Ada", "Bayo", "Chi");
  await page.getByRole("link", { name: "Scores" }).click();
  await page.getByRole("button", { name: "Correct a score" }).click();
  await page.getByRole("button", { name: "Give 1 to Bayo" }).click();
  await page.getByRole("button", { name: "Give 1 to Bayo" }).click();
  await page.getByRole("button", { name: "Undo last change" }).click();
  await page.reload();

  const first = page.getByRole("list", { name: "Ranking" }).getByRole("listitem").first();
  await expect(first).toContainText("Bayo");
  await expect(first).toContainText("1 pt");

  await page.getByRole("link", { name: "End the night" }).click();
  await expect(page.getByRole("heading", { name: "Winner" })).toBeVisible();

  await page.getByRole("link", { name: "Back to scores" }).click();
  await page.getByRole("button", { name: "Start a new night" }).click();
  await page.getByRole("button", { name: "Clear scores, keep the names" }).click();
  await expect(first).toContainText("0 pts");
});

test("nothing spills off the side of the screen", async ({ page }) => {
  await page.goto("/players");
  await page.getByRole("button", { name: "Fill with numbers" }).click();
  for (const path of ["/", "/players", "/games", "/games/impostor", "/games/impostor/play", "/games/powerpoint-party/play", "/games/debate-arena/play", "/games/charades/play", "/leaderboard", "/awards"]) {
    await page.goto(path);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow, path).toBe(0);
  }
});

test("the start page demo shows a new topic and slide that fit", async ({ page }) => {
  await page.goto("/");
  const slide = page.getByTestId("demo-slide");
  const before = await slide.innerText();
  for (let i = 0; i < 25; i++) {
    await page.getByRole("button", { name: "Give me another" }).click();
    const spill = await slide.evaluate((el) => {
      const inner = el.firstElementChild!.firstElementChild!.getBoundingClientRect();
      return Math.max(inner.height - el.clientHeight, el.scrollWidth - el.clientWidth);
    });
    expect(spill, await slide.innerText()).toBeLessThanOrEqual(0);
  }
  expect(await slide.innerText()).not.toBe(before);
});

test("long names never spill off a small phone", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto("/players");
  for (const name of ["Oluwadamilola", "Mojoyinoluwa", "WWWWWWWWWWWWWWWWWWWW", "Ọlúwaṣeun"]) {
    await page.getByLabel("Player name").fill(name);
    await page.getByRole("button", { name: "Add", exact: true }).click();
  }
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
  ).toBeLessThanOrEqual(0);
  await page.goto("/games/impostor/play");
  await page.getByRole("button", { name: "Deal the roles" }).click();
  const spill = () =>
    page.evaluate(() => {
      const h1 = document.querySelector("h1")!;
      return Math.max(
        document.documentElement.scrollWidth - innerWidth,
        h1.scrollWidth - h1.clientWidth,
      );
    });
  for (let person = 0; person < 4; person++) {
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Pass to");
    expect(await spill()).toBeLessThanOrEqual(0);
    await page.getByRole("button", { name: /^I'm/ }).click();
    await page.getByText("I can't hold").click();
    await page.getByRole("button", { name: "Tap to show" }).click();
    expect(await spill()).toBeLessThanOrEqual(0);
    await page.getByRole("button", { name: "Tap to hide" }).click();
    await page.getByRole("button", { name: /next person|Everyone is ready/ }).click();
  }
});

test("the lettering still loads without internet", async ({ page, context }) => {
  await page.goto("/");
  await page.evaluate(() => navigator.serviceWorker.ready);
  await context.setOffline(true);
  await page.goto("/games/charades");
  const loaded = await page.evaluate(async () => {
    await document.fonts.ready;
    return [...document.fonts].filter((f) => f.status === "loaded").map((f) => f.family);
  });
  expect(loaded.some((family) => /lexend/i.test(family))).toBe(true);
});

test("pages not opened before still work without internet", async ({ page, context }) => {
  await page.goto("/players");
  await addNames(page, "Ada", "Bayo", "Chi", "Dami");
  await page.evaluate(() => navigator.serviceWorker.ready);
  await context.setOffline(true);

  await page.reload();
  await expect(page.getByText("Dami")).toBeVisible();
  await page.getByRole("link", { name: "Choose a game" }).click();
  await page.getByRole("link", { name: "Choose Charades" }).click();
  await expect(page.getByText("Is this showing on a TV?")).toBeVisible();
  await page.goto("/games/debate-arena/play");
  await expect(page.getByText("Pick a topic and sides")).toBeVisible();
});

test("the page does not reload when the internet comes back", async ({ page, context }) => {
  await page.goto("/players");
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.getByLabel("Player name").fill("Half typed");
  await context.setOffline(true);
  await context.setOffline(false);
  await page.waitForTimeout(1000);
  await expect(page.getByLabel("Player name")).toHaveValue("Half typed");
});
