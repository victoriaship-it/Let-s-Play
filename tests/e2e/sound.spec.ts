import { expect, test, type Page } from "@playwright/test";
import words from "../../src/core/sound/words.json";
import { fillWithNumbers } from "./players";

/** Counts every sound the page starts. */
async function listen(page: Page) {
  await page.addInitScript(() => {
    Object.assign(window, { heard: 0 });
    for (const node of [OscillatorNode, AudioBufferSourceNode]) {
      const start = node.prototype.start;
      node.prototype.start = function (...when: [number?]) {
        (window as unknown as { heard: number }).heard++;
        start.apply(this, when);
      };
    }
  });
}
const heard = (page: Page) => page.evaluate(() => (window as unknown as { heard: number }).heard);
const button = (page: Page, name: string | RegExp) => page.getByRole("button", { name });
const soundButton = (page: Page, name: string) =>
  button(page, name).filter({ visible: true }).first();

test("the dice makes a sound, and the sound can be turned off for good", async ({ page }) => {
  await listen(page);
  await page.goto("/games/snakes-and-ladders/play");
  await button(page, "Just me").click();
  await button(page, "Start the game").click();
  await expect(button(page, "Roll the dice")).toBeEnabled();
  expect(await heard(page)).toBe(0);
  await button(page, "Roll the dice").click();
  await expect.poll(() => heard(page)).toBeGreaterThan(0);

  await soundButton(page, "Turn sound off").click();
  const before = await heard(page);
  await page.waitForTimeout(3000);
  expect(await heard(page)).toBe(before);

  await page.reload();
  await expect(soundButton(page, "Turn sound on")).toBeEnabled();
  await soundButton(page, "Turn sound on").click();
  await expect.poll(() => heard(page)).toBeGreaterThan(0);
});

test("the last three seconds can be heard", async ({ page }) => {
  await page.clock.install();
  await listen(page);
  await fillWithNumbers(page, 4);
  await page.goto("/games/powerpoint-party/play");
  await button(page, "Set the order").click();
  await button(page, /^Start with/).click();
  await button(page, "I'll take it").click();
  await page.clock.runFor(56_000);
  expect(await heard(page)).toBe(0);
  await page.clock.runFor(3_500);
  // Each tick is made of two sounds.
  expect(await heard(page)).toBe(6);
});

test("people in the living room make a sound when they are tapped", async ({ page }) => {
  await listen(page);
  await page.goto("/");
  await button(page, "Tap Tolu").click();
  await expect.poll(() => heard(page)).toBeGreaterThan(0);
});

test("only one sound is heard at a time", async ({ page }) => {
  await page.addInitScript(() => {
    const cut: number[] = [];
    Object.assign(window, { cut });
    const fade = AudioParam.prototype.setTargetAtTime;
    AudioParam.prototype.setTargetAtTime = function (to, ...rest) {
      cut.push(to);
      return fade.call(this, to, ...rest);
    };
  });
  const cuts = () => page.evaluate(() => (window as unknown as { cut: number[] }).cut);
  await page.goto("/");
  await button(page, "Tap Tolu").click();
  await page.waitForTimeout(300);
  expect(await cuts()).toEqual([]);
  // The next sound silences the one before it.
  await button(page, "Tap Chidinma").click();
  await expect.poll(cuts).toEqual([0]);
});

test("last card is shouted in a real voice, unless the sound is off", async ({ page }) => {
  await page.addInitScript(() => {
    const said: number[] = [];
    Object.assign(window, { said });
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...when) {
      // Only the recording is this long.
      if (this.buffer!.duration > 10) said.push(when[1]!);
      return start.apply(this, when);
    };
  });
  const said = () => page.evaluate(() => (window as unknown as { said: number[] }).said);
  await page.goto("/games/last-card/play");
  await page.getByRole("button", { name: "2", exact: true }).click();
  await button(page, "Start the game").click();
  await expect(page.getByRole("list", { name: "At the table" })).toBeVisible();
  await page.evaluate(() => {
    const card = (shape: string | null, number: number) => ({
      id: `${shape}-${number}`,
      shape,
      number,
    });
    const saved = JSON.parse(localStorage["lets-play:night"]);
    const { state } = saved.state.tables["last-card"];
    state.turn = 0;
    state.hands = [
      [
        card("circle", 1),
        card("circle", 14),
        card(null, 20),
        card("star", 4),
        card("star", 5),
        card("star", 1),
        card("star", 14),
      ],
      [card("cross", 3), card("cross", 7), card("cross", 10)],
    ];
    state.pile = [card("circle", 7)];
    localStorage["lets-play:night"] = JSON.stringify(saved);
  });
  const recording = page.waitForResponse("**/voice/last-card-words.mp3");
  await page.reload();
  await (await recording).finished();
  await button(page, /^I'm Player 1/).click();
  await page.waitForTimeout(500);
  const hand = page.getByTestId("hand");
  await hand.getByRole("button", { name: /^circle 1,/ }).press("Enter");
  await expect.poll(said).toEqual([words["Hold on!"][0]]);
  await hand.getByRole("button", { name: /^circle 14/ }).press("Enter");
  await expect.poll(said).toEqual([words["Hold on!"][0], words["General market!"][0]]);
  await soundButton(page, "Turn sound off").click();
  await hand.getByRole("button", { name: /^20/ }).press("Enter");
  await button(page, "I need star").click();
  await expect(page.getByRole("status")).toContainText("I need star");
  expect(await said()).toHaveLength(2);
});
