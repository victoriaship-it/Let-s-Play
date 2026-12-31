import { expect, test, type Locator, type Page } from "@playwright/test";
import { fillWithNumbers, pickGame } from "./players";

const START_TEXT: Record<string, string> = {
  Impostor: "Deal the roles",
  "PowerPoint Party": "Set the order",
  "Make It Make Sense": "Set the order",
  "Pitch Me If You Can": "Set the order",
  "Family Meeting": "Set the order",
  "Say It Like": "Set the order",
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

test("from the start screen into a game, adding players on the way", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Start playing" }).click();
  await page.getByRole("link", { name: "Play Charades" }).click();

  await expect(page.getByRole("heading", { name: "Who is playing?" })).toBeVisible();
  const next = page.getByRole("button", { name: "Next", exact: true });
  await expect(page.getByText("Add 4 more players to start.")).toBeVisible();
  await addNames(page, "Ada", "Bayo", "Chi");
  await expect(next).toBeDisabled();
  await addNames(page, "Dami");
  await next.click();
  await expect(page.getByRole("button", { name: START_TEXT.Charades! })).toBeVisible();

  // Names can be changed from the setup screen, and the teams follow.
  await page.getByRole("button", { name: "Change players" }).click();
  await addNames(page, "Efe");
  await next.click();
  await expect(page.getByLabel("Team for Efe")).toBeVisible();

  // Every other game already knows who is playing, also after a refresh.
  await page.reload();
  await expect(page.getByLabel("Team for Efe")).toBeVisible();
  for (const [game, hasSecrets] of [
    ["Impostor", true],
    ["PowerPoint Party", false],
    ["Make It Make Sense", false],
    ["Debate Arena", false],
    ["Charades", true],
    ["Pitch Me If You Can", true],
    ["Family Meeting", false],
    ["Say It Like", true],
  ] as const) {
    await page.goto("/games");
    await pickGame(page, game);
    await expect(page.getByRole("button", { name: START_TEXT[game]! })).toBeVisible();
    await expect(page.getByText("Is this showing on a TV?")).toHaveCount(hasSecrets ? 1 : 0);
  }
});

test("old links to a game's page still work", async ({ page }) => {
  await page.goto("/games/impostor");
  await expect(page).toHaveURL(/\/games\/impostor\/play$/);
});

test("scores can be corrected, undone, kept through a refresh and cleared", async ({ page }) => {
  await page.goto("/players");
  await addNames(page, "Ada", "Bayo", "Chi");
  await page.getByRole("link", { name: "Scores" }).click();
  await page.getByRole("button", { name: "Correct a score" }).click();
  await page.getByRole("button", { name: "Give 1 to Bayo" }).click();
  await page.getByRole("button", { name: "Give 1 to Bayo" }).click();
  await page.getByRole("button", { name: "Undo last change" }).click();
  await expect(page.getByRole("list", { name: "Points to take back" })).toContainText("Bayo +1");
  await expect(page.getByRole("button", { name: "Yes, take it back" })).toBeInViewport({
    ratio: 1,
  });
  await page.getByRole("button", { name: "Yes, take it back" }).click();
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
  await addNames(page, "Oluwatobiloba Adeyemi-Coker".slice(0, 24));
  await page.getByRole("button", { name: "Fill with numbers" }).click();
  for (const path of [
    "/",
    "/players",
    "/games",
    "/games/impostor/play",
    "/games/powerpoint-party/play",
    "/games/debate-arena/play",
    "/games/charades/play",
    "/leaderboard",
    "/awards",
  ]) {
    await page.goto(path);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow, path).toBe(0);
  }
});

test("visitors can play a round of Impostor on the start page", async ({ page }) => {
  await page.goto("/");
  await page.locator("#games").getByRole("button", { name: /Bayo/ }).click();
  await expect(page.getByText("Bayo was innocent. It was Chidinma.")).toBeVisible();
  await page.getByRole("button", { name: "Next word" }).click();
  await page.locator("#games").getByRole("button", { name: /Tolu/ }).click();
  await expect(page.getByText("Correct! Tolu had no idea.")).toBeVisible();
});

test("the start page keeps working when the light goes", async ({ page }) => {
  await page.goto("/");
  // The two buttons stay side by side, with the light on and off, even on the smallest phone.
  const sideBySide = async (second: string) => {
    const first = (await page.getByRole("link", { name: "Start playing" }).boundingBox())!;
    const other = (await page.getByRole("button", { name: second }).boundingBox())!;
    expect(other.y).toBe(first.y);
    expect(other.x).toBeGreaterThan(first.x + first.width);
  };
  const size = page.viewportSize()!;
  await page.setViewportSize({ width: 320, height: 640 });
  await sideBySide("Take the light");
  await page.setViewportSize(size);
  await sideBySide("Take the light");
  await page.getByRole("button", { name: "Take the light" }).click();
  await expect(page.getByText("NEPA has taken the light.")).toBeVisible();
  await sideBySide("Up NEPA!");
  // The menu goes dark too. White words on a pale bar could not be read.
  await expect(page.getByRole("banner")).toHaveCSS("background-color", "rgb(23, 21, 43)");
  await expect(page.getByRole("banner")).toHaveCSS("color", "rgb(255, 255, 255)");
  await page.getByRole("button", { name: "Up NEPA!" }).click();
  await expect(page.getByText("no wahala")).toBeVisible();
});

test("visitors can guess an act on the start page", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Fishing" }).click();
  await expect(page.getByText("No. Starting a generator!")).toBeVisible();
  await page.getByRole("button", { name: "Next act" }).click();
  await page.getByRole("button", { name: "Carrying a basin on your head" }).click();
  await expect(page.getByText("Correct! Your team gets it.")).toBeVisible();
});

/** How far any words stick out of the slide. */
const spillOf = (slide: Locator) =>
  slide.evaluate((el) => {
    const frame = el.getBoundingClientRect();
    const words = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let worst = 0;
    while (words.nextNode()) {
      const text = words.currentNode;
      if (!text.textContent!.trim() || text.parentElement!.closest("svg, [aria-hidden]")) continue;
      const range = document.createRange();
      range.selectNodeContents(text);
      const box = range.getBoundingClientRect();
      worst = Math.max(
        worst,
        frame.left - box.left,
        box.right - frame.right,
        frame.top - box.top,
        box.bottom - frame.bottom,
      );
    }
    return Math.round(worst);
  });

test("the start page demo shows a new topic and slide that fit", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const slide = page.getByTestId("demo-slide");
  const before = await slide.innerText();
  for (let i = 0; i < 80; i++) {
    await page.getByRole("button", { name: "Give me another" }).click();
    if (i === 0) expect(await slide.innerText()).not.toBe(before);
    const spill = await spillOf(slide);
    expect(spill, await slide.innerText()).toBeLessThanOrEqual(0);
  }
});

test("a party popper sprays when the mouse comes in, then cleans up", async ({ page }) => {
  await page.goto("/");
  const paper = page.getByTestId("confetti");
  await page.getByRole("heading", { name: "Somebody must win tonight" }).hover();
  await expect(paper.locator("span")).not.toHaveCount(0);
  await expect(paper.locator("span")).toHaveCount(0, { timeout: 8000 });
});

test("visitors can sell, judge and change voices on the start page", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "They are imported." }).click();
  await expect(page.getByText("Carry your market and go.")).toBeVisible();
  await page.getByRole("button", { name: "Your mother has a pair." }).click();
  await expect(page.getByText("Wrap it for me!")).toBeVisible();

  await page.getByRole("button", { name: "Guilty", exact: true }).click();
  await expect(page.getByText("He will wash all the plates.")).toBeVisible();
  await page.getByRole("button", { name: "Next case" }).click();
  await expect(page.getByText("packing the chairs")).toBeVisible();

  await page.getByRole("button", { name: "A landlord in January" }).click();
  await expect(page.getByText("It was due on the first.")).toBeVisible();
});

test("the menu stays at the top, but never covers a presentation", async ({ page }) => {
  await page.goto("/");
  const menu = page.getByRole("banner");
  await page.getByRole("heading", { name: "Bring your own gist" }).scrollIntoViewIfNeeded();
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(1000);
  await expect.poll(async () => (await menu.boundingBox())!.y).toBe(0);
  await menu.getByRole("link", { name: "Players" }).click();
  await addNames(page, "Ada", "Bayo", "Chi");

  await page.goto("/games/powerpoint-party/play");
  for (const name of ["Set the order", /^Start with/, "I'll take it", "Start presenting"])
    await page.getByRole("button", { name }).click();
  await expect(page.getByText("Slide 1 of 5")).toBeVisible();
  const onTop = await page.evaluate(
    () => document.elementFromPoint(innerWidth / 2, 20)!.closest("header") === null,
  );
  expect(onTop).toBe(true);
});

test("on a phone the menu makes room for the game, and the way out stays", async ({
  page,
}, info) => {
  const phone = info.project.name === "phone";
  await fillWithNumbers(page, 5);
  const menu = page.getByRole("banner");
  await expect(menu).toBeVisible();
  await page.goto("/games/charades/play");
  await expect(menu).toBeVisible({ visible: !phone });
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  const back = page.getByRole("link", { name: "Back to all games" }).filter({ visible: true });
  await expect(back).toBeInViewport({ ratio: 1 });
  await back.click();
  await expect(menu).toBeVisible();
});

test("Edit and Remove are small, but easy to tap", async ({ page }) => {
  await fillWithNumbers(page, 3);
  for (const name of ["Edit Player 1", "Remove Player 1"]) {
    const area = await page.getByRole("button", { name, exact: true }).evaluate((button) => {
      const { left, width, top, height } = button.getBoundingClientRect();
      const hit = (y: number) => document.elementFromPoint(left + width / 2, y) === button;
      let [from, to] = [top + height / 2, top + height / 2];
      while (hit(from - 1)) from--;
      while (hit(to + 1)) to++;
      return to - from;
    });
    expect(area).toBeGreaterThanOrEqual(44);
  }
});

test("the footer leads to every page, and its big name fills the width", async ({ page }) => {
  await page.goto("/");
  const footer = page.getByRole("contentinfo");
  await expect(footer.getByRole("navigation", { name: "Play" }).getByRole("link")).toHaveCount(12);
  const [name, box] = await footer.locator("text").evaluate((text) => {
    const outer = text.closest("svg")!.getBoundingClientRect();
    return [text.getBoundingClientRect().width, outer.width];
  });
  expect(name! / box!).toBeGreaterThan(0.97);
  for (const title of ["Privacy Policy", "Terms & Conditions", "FAQ", "Photo credits"]) {
    await footer.getByRole("link", { name: title }).click();
    await expect(page.getByRole("heading", { name: title, level: 1 })).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
    ).toBeLessThanOrEqual(0);
  }
});

test("the matching slides on the start page fit", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const slide = page.getByTestId("deck-slide");
  for (let i = 0; i < 15; i++) {
    const spill = await spillOf(slide);
    expect(spill, await slide.innerText()).toBeLessThanOrEqual(0);
    await page.getByRole("button", { name: "Next slide", exact: true }).click();
    if (i % 5 === 4) await page.getByRole("button", { name: "Change the topic" }).click();
  }
});

test("visitors can make somebody defend their own gist", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Show me another" }).click();
  await expect(page.getByText("The night Chidinma cooked")).toBeVisible();
  await page.getByLabel("Try one about your friends").fill("Who hid the remote");
  await page.getByRole("button", { name: "Make Bayo defend it" }).click();
  await expect(page.getByText("Who hid the remote")).toBeVisible();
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
    expect(await spill()).toBeLessThanOrEqual(0);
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
  expect(loaded.some((family) => /grandstander/i.test(family))).toBe(true);
});

test("pages not opened before still work without internet", async ({ page, context }) => {
  await page.goto("/players");
  await addNames(page, "Ada", "Bayo", "Chi", "Dami");
  await page.evaluate(() => navigator.serviceWorker.ready);
  await context.setOffline(true);

  await page.reload();
  await expect(page.getByText("Dami")).toBeVisible();
  await page.getByRole("link", { name: "Choose a game" }).click();
  await page.getByRole("link", { name: "Play Charades" }).click();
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

test("every game shows its main button without scrolling", async ({ page }, info) => {
  await page.setViewportSize(
    info.project.name === "phone" ? { width: 360, height: 640 } : { width: 1280, height: 720 },
  );
  await page.goto("/players");
  await addNames(page, "Ada", "Bayo", "Chi", "Dapo", "Efe", "Femi");
  for (const name of Object.keys(START_TEXT)) {
    const id = name.toLowerCase().replaceAll(" ", "-").replace("pitch-me-if-you-can", "pitch-me");
    await page.goto(`/games/${id}/play`);
    await expect(page.getByRole("button", { name: START_TEXT[name]! })).toBeInViewport({
      ratio: 1,
    });
    expect(await page.evaluate(() => scrollY)).toBe(0);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
    ).toBeLessThanOrEqual(0);
  }
});

test("the back button leaves a game, and the game carries on afterwards", async ({ page }) => {
  await fillWithNumbers(page, 4);
  await page.goto("/games/charades/play");
  await page.getByRole("button", { name: "Start with these teams" }).click();
  const title = await page.getByRole("heading", { level: 1 }).innerText();
  const back = page.getByRole("link", { name: "Back to all games" });
  await expect(back.filter({ visible: true })).toBeInViewport();
  await back.filter({ visible: true }).click();
  await expect(page.getByRole("heading", { name: "Pick a game" })).toBeVisible();
  await page.getByRole("link", { name: "Play Charades" }).click();
  await expect(page.getByRole("heading", { name: title, level: 1 })).toBeVisible();
});

test("the start page always opens at the top", async ({ page }) => {
  const logo = page.getByRole("banner").getByRole("link", { name: "Let's Play" });
  const height = () => page.evaluate(() => Math.round(window.scrollY));
  for (const path of ["/games", "/players", "/leaderboard", "/faq", "/"]) {
    await page.goto(path);
    await page.evaluate(() => window.scrollTo({ top: 1500, behavior: "instant" }));
    await logo.click();
    await expect(page).toHaveURL("/");
    await expect(page.getByRole("contentinfo")).toBeAttached();
    // Long enough for a slide down the page to show itself.
    await page.waitForTimeout(1000);
    expect(await height(), `from ${path}`).toBe(0);
  }
});
