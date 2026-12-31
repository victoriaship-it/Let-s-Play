import { expect, test, type Page } from "@playwright/test";
import { fillWithNumbers } from "./players";
import {
  getSlide,
  prompts,
  slides as deckSlides,
  slidesFor,
} from "../../src/games/make-it-make-sense/decks";
import { slides as partySlides, type Slide } from "../../src/games/powerpoint-party/slides";

const STORAGE_KEY = "lets-play:night";

async function openSettings(page: Page, count: number, game = "powerpoint-party") {
  await fillWithNumbers(page, count);
  await expect(page.getByRole("list", { name: "Players" }).getByRole("listitem")).toHaveCount(
    count,
  );
  await page.goto(`/games/${game}/play`);
  await expect(page.getByRole("button", { name: "Set the order" })).toBeVisible();
}

const button = (page: Page, name: string | RegExp) => page.getByRole("button", { name });

test("a full game: swap, five slides, votes with a tie, and points", async ({ page }) => {
  await openSettings(page, 3);
  await button(page, "Set the order").click();
  await button(page, /^Start with/).click();

  const topic = page.getByTestId("topic");
  const first = await topic.innerText();
  await button(page, "Swap it").click();
  await expect(topic).not.toHaveText(first);
  await expect(button(page, "You have used your swap")).toBeDisabled();

  for (let act = 0; act < 3; act++) {
    await button(page, "I'll take it").click();
    await expect(page.getByTestId("slide")).toHaveCount(0);
    await button(page, "Start presenting").click();
    await expect(page.getByText("Slide 1 of 5")).toBeVisible();
    await page.keyboard.press("ArrowRight");
    await expect(page.getByText("Slide 2 of 5")).toBeVisible();
    await page.keyboard.press("ArrowLeft");
    await expect(page.getByText("Slide 1 of 5")).toBeVisible();
    await page.getByTestId("slide").click();
    await button(page, "Next").click();
    await button(page, "Next").click();
    await button(page, "Next").click();
    await expect(page.getByText("Slide 5 of 5")).toBeVisible();
    await button(page, "Finish").click();
    await button(page, act < 2 ? /^Next up/ : "Time to vote").click();
  }

  await page.getByRole("group", { name: "Funniest" }).getByText("Player 1").click();
  await page.getByRole("group", { name: "Most convincing" }).getByText("Player 1").click();
  await page.getByRole("group", { name: "Most convincing" }).getByText("Player 2").click();
  await expect(button(page, "Pick a winner for all three")).toBeDisabled();
  await page.getByRole("group", { name: "Most unhinged" }).getByText("Player 3").click();
  await button(page, "Give the points").click();
  await page.reload();
  await button(page, "See the scores").click();
  const ranking = page.getByRole("list", { name: "Ranking" }).getByRole("listitem");
  await expect(ranking).toHaveText([/Player 1\s*3/, /Player 3\s*2/, /Player 2\s*1/]);
});

test("time running out ends the presentation", async ({ page }) => {
  await page.clock.install();
  await openSettings(page, 3);
  await button(page, "Set the order").click();
  await button(page, /^Start with/).click();
  await button(page, "I'll take it").click();
  await button(page, "Start presenting").click();
  await page.clock.runFor(60_000);
  await expect(page.getByRole("timer")).toHaveText("1:00");
  await button(page, "Pause").click();
  await page.clock.runFor(30_000);
  await expect(page.getByRole("timer")).toHaveText("1:00");
  await button(page, "Resume").click();
  await page.clock.runFor(61_000);
  await expect(page.getByRole("heading", { name: "Time up!" })).toBeVisible();
});

test("twelve players: six suggested, pairs, and only our own topics", async ({ page }) => {
  await openSettings(page, 12);
  await expect(page.getByText("6 presentations")).toBeVisible();
  await page.getByText("In pairs", { exact: true }).click();
  await expect(page.getByText("3 presentations")).toBeVisible();
  for (const topic of ["Why Auntie's stew is <b>illegal</b>", "Who finished the meat"]) {
    await page.getByLabel("New topic").fill(topic);
    await button(page, "Add").click();
  }
  await page.getByText("More options").click();
  await button(page, "Clear all").click();
  await page.getByText("Your own topics").last().click();
  await expect(page.getByText("2 topics to pick from")).toBeVisible();
  await button(page, "Set the order").click();
  await expect(page.getByRole("main").getByRole("listitem")).toHaveCount(3);
  await expect(page.getByRole("main").getByRole("listitem").first()).toContainText(" and ");
  await button(page, /^Start with/).click();
  await expect(page.getByTestId("topic")).toHaveText(/illegal|finished the meat/);
});

test("Make It Make Sense: slides belong to the topic, also after a swap", async ({ page }) => {
  await openSettings(page, 3, "make-it-make-sense");
  await expect(page.getByText("48 topics to pick from")).toBeVisible();
  await expect(page.getByLabel("New topic")).toHaveCount(0);
  await button(page, "Set the order").click();
  await button(page, /^Start with/).click();
  await button(page, "Swap it").click();
  const topic = await page.getByTestId("topic").innerText();
  const saved = () =>
    page.evaluate(
      (key) => JSON.parse(localStorage.getItem(key)!).state.currentGame.state,
      STORAGE_KEY,
    );
  const { slideIds } = await saved();
  expect(slideIds).toHaveLength(5);
  const written = prompts.find((prompt) => prompt.text === topic)!;
  expect(slideIds).toEqual(slidesFor(written.id).map((slide) => slide.id));

  for (let act = 0; act < 3; act++) {
    await button(page, "I'll take it").click();
    await button(page, "Start presenting").click();
    const { slideIds: shown } = await saved();
    await expect(page.getByTestId("slide")).toContainText(getSlide(shown[0])!.title);
    await expect(page.getByTestId("cue")).not.toBeEmpty();
    for (let i = 0; i < 4; i++) await button(page, "Next").click();
    await button(page, "Finish").click();
    await button(page, act < 2 ? /^Next up/ : "Time to vote").click();
  }
  for (const vote of ["Funniest", "Most convincing", "Most unhinged"])
    await page.getByRole("group", { name: vote }).getByText("Player 2").click();
  await button(page, "Give the points").click();
  await button(page, "See the scores").click();
  await expect(
    page.getByRole("list", { name: "Ranking" }).getByRole("listitem").first(),
  ).toHaveText(/Player 2\s*6/);
});

/** In parts, so that they can run at the same time. */
const inParts = (game: string, slides: readonly Slide[], size = 75) =>
  Array.from({ length: Math.ceil(slides.length / size) }, (_, part) => ({
    game,
    part: part + 1,
    slides: slides.slice(part * size, (part + 1) * size),
  }));

for (const { game, part, slides } of [
  ...inParts("powerpoint-party", partySlides),
  ...inParts("make-it-make-sense", deckSlides),
])
  test(`every ${game} slide fits on a small phone, a sideways phone and a TV, part ${part}`, async ({
    page,
  }, info) => {
    test.slow();
    await openSettings(page, 3, game);
    await button(page, "Set the order").click();
    await button(page, /^Start with/).click();
    await button(page, "I'll take it").click();
    await page.evaluate(
      ([key, slideIds]) => {
        const saved = JSON.parse(localStorage.getItem(key as string)!);
        saved.state.currentGame.state = {
          ...saved.state.currentGame.state,
          phase: "present",
          slideIds,
          slideIndex: 0,
        };
        localStorage.setItem(key as string, JSON.stringify(saved));
      },
      [STORAGE_KEY, slides.map((s) => s.id)] as const,
    );
    await page.reload();
    const sizes =
      info.project.name === "phone"
        ? [
            { width: 360, height: 640 },
            { width: 740, height: 360 },
          ]
        : [
            { width: 1280, height: 720 },
            { width: 1920, height: 1080 },
          ];
    const tooBig: string[] = [];
    for (const [index, slide] of slides.entries()) {
      await expect(page.getByText(`Slide ${index + 1} of`)).toBeVisible();
      for (const size of sizes) {
        await page.setViewportSize(size);
        const over = await page.getByTestId("slide").evaluate((el) => {
          for (const move of el.getAnimations({ subtree: true }))
            if (move.effect?.getComputedTiming().endTime !== Infinity) move.finish();
          const box = el.getBoundingClientRect();
          // All the letters must be inside the slide, and not stick out of what they sit in.
          let over = 0;
          const texts = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
          for (let text = texts.nextNode(); text; text = texts.nextNode()) {
            if (!text.nodeValue!.trim() || text.parentElement!.closest("[aria-hidden]")) continue;
            const range = document.createRange();
            range.selectNodeContents(text);
            const line = range.getBoundingClientRect();
            const holder = text.parentElement!.getBoundingClientRect();
            over = Math.max(
              over,
              box.top - line.top,
              line.bottom - box.bottom,
              box.left - line.left,
              line.right - box.right,
              holder.left - line.left,
              line.right - holder.right,
            );
          }
          return over;
        });
        if (over > 3)
          tooBig.push(`${slide.id} at ${size.width}x${size.height}: ${Math.round(over)}px`);
      }
      if (index < slides.length - 1) await page.keyboard.press("ArrowRight");
    }
    expect(tooBig).toEqual([]);
  });
