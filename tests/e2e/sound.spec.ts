import { expect, test, type Page } from "@playwright/test";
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
