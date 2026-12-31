import { expect, test, type Page } from "@playwright/test";
import { BOARD_IDS, GAME_IDS } from "../../src/core/types";

const open = async (page: Page, game: string) => {
  await page.goto(`/games/${game}/play`);
  await page
    .getByRole("button", { name: /how to play/i })
    .filter({ visible: true })
    .click();
  return page.getByRole("dialog");
};

/** The tests speed up the clock, which a real voice can't follow, so they play without it. */
const silence = (page: Page) => page.route("**/voice/*.mp3", (route) => route.abort());

for (const game of [...GAME_IDS, ...BOARD_IDS]) {
  test(`${game}: the video plays to the end by itself`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await silence(page);
    await page.clock.install();
    const film = await open(page, game);
    const caption = film.getByTestId("caption");
    const letsPlay = film.getByRole("button", { name: "Let's play" });
    await expect(caption).toBeVisible();
    await expect(film.getByRole("button", { name: "Pause" })).toBeInViewport({ ratio: 1 });
    await expect(film.getByRole("button", { name: /next|back|read/i })).toHaveCount(0);
    const captions = new Set<string>();
    for (let step = 0; step < 50 && !(await letsPlay.isVisible()); step++) {
      captions.add(await caption.innerText());
      await page.clock.runFor(3_000);
      // Nothing drawn may be cut off at the sides, and nothing may push the page sideways.
      const cut = await film.evaluate((dialog) => {
        const frame = dialog.querySelector("svg.film-picture")!;
        frame.getAnimations({ subtree: true }).forEach((animation) => {
          if (animation.effect?.getTiming().iterations !== Infinity) animation.finish();
        });
        const edge = frame.getBoundingClientRect();
        const words = [...frame.querySelectorAll("text")].filter((text) => {
          const box = text.getBoundingClientRect();
          return box.left < edge.left || box.right > edge.right || box.top < edge.top;
        });
        return [
          ...words.map((text) => text.textContent),
          ...(dialog.scrollWidth > dialog.clientWidth ? ["the page"] : []),
        ];
      });
      expect(cut).toEqual([]);
    }
    expect(captions.size).toBeGreaterThanOrEqual(7);
    await letsPlay.click();
    await expect(film).toBeHidden();
    expect(errors).toEqual([]);
  });
}

test("the video stops when paused, and can be watched again", async ({ page }) => {
  await silence(page);
  await page.clock.install();
  const film = await open(page, "impostor");
  const caption = film.getByTestId("caption");
  await expect(film.getByRole("button", { name: "Pause" })).toBeVisible();
  await page.clock.runFor(12_000);
  await expect(caption).toContainText("Sit close together");

  await film.getByRole("button", { name: "Pause" }).click();
  await page.clock.runFor(60_000);
  await expect(caption).toContainText("Sit close together");

  await film.locator("svg.film-picture").click();
  await page.clock.runFor(150_000);
  await film.getByRole("button", { name: "Watch again" }).click();
  await expect(caption).toContainText("Impostor.");
  await page.keyboard.press("Escape");
  await expect(film).toBeHidden();
});

test("the video works without internet", async ({ page, context }) => {
  await page.goto("/");
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined));
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  await context.setOffline(true);
  // The voice was never played here before, but it was saved on the first visit.
  const voice = page.waitForResponse(/\/voice\/pitch-me/);
  const film = await open(page, "pitch-me");
  expect((await voice).status()).toBe(200);
  await expect(film.getByTestId("caption")).toContainText("Pitch Me If You Can");
});

test("the video starts to talk by itself, and the sound can be turned off", async ({ page }) => {
  const film = await open(page, "say-it-like");
  const caption = film.getByTestId("caption");
  await expect(film.getByRole("button", { name: "Turn sound off" })).toBeVisible();
  // The pictures change with the voice.
  await expect(caption).toContainText("at least 3 people", { timeout: 15_000 });
  await film.getByRole("button", { name: "Turn sound off" }).click();
  await expect(film.getByRole("button", { name: "Turn sound on" })).toBeVisible();
  await expect(caption).toContainText("On your turn", { timeout: 20_000 });
});

test("the video goes on when the sound gets stuck", async ({ page }) => {
  // A player that says it is playing, but never moves.
  await page.addInitScript(() => {
    HTMLMediaElement.prototype.play = () => Promise.resolve();
  });
  await page.clock.install();
  const film = await open(page, "say-it-like");
  await expect(film.getByRole("button", { name: "Turn sound off" })).toBeVisible();
  await page.clock.runFor(16_000);
  await expect(film.getByTestId("caption")).toContainText("at least 3 people");
  await expect(film.getByRole("button", { name: "Turn sound off" })).toBeHidden();
});
