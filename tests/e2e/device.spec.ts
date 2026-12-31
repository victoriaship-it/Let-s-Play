import { expect, test, type Page } from "@playwright/test";
import { fillWithNumbers } from "./players";

type Watched = { awake: number; buzzes: number };

/** Stands in for the phone's screen lock and speaker, and counts how they are used. */
async function watchDevice(page: Page) {
  await page.addInitScript(() => {
    const seen = { awake: 0, buzzes: 0 };
    Object.assign(window, { seen });
    Object.defineProperty(navigator, "wakeLock", {
      value: {
        request: async () => {
          seen.awake++;
          const lock = {
            released: false,
            release: async () => {
              if (!lock.released) seen.awake--;
              lock.released = true;
            },
          };
          return lock;
        },
      },
    });
    const start = OscillatorNode.prototype.start;
    OscillatorNode.prototype.start = function (when) {
      // Only the buzzer is this harsh. The clock ticks before it in a softer voice.
      if (this.type === "square") seen.buzzes++;
      start.call(this, when);
    };
  });
}
const seen = (page: Page) =>
  page.evaluate(() => ({ ...(window as unknown as { seen: Watched }).seen }));
const button = (page: Page, name: string | RegExp) => page.getByRole("button", { name });

test("the screen stays on during a game, and only then", async ({ page }) => {
  await watchDevice(page);
  await page.goto("/games");
  expect((await seen(page)).awake).toBe(0);
  await page.getByRole("link", { name: "Play Impostor" }).click();
  await expect.poll(async () => (await seen(page)).awake).toBe(1);
  await page.getByRole("link", { name: "Back to all games" }).filter({ visible: true }).click();
  await expect(page.getByRole("heading", { name: "Pick a game" })).toBeVisible();
  await expect.poll(async () => (await seen(page)).awake).toBe(0);
});

test("a buzzer goes off when the time is up", async ({ page }) => {
  await page.clock.install();
  await watchDevice(page);
  await fillWithNumbers(page, 4);
  await page.goto("/games/powerpoint-party/play");
  await button(page, "Set the order").click();
  await button(page, /^Start with/).click();
  await button(page, "I'll take it").click();
  await page.clock.runFor(50_000);
  expect((await seen(page)).buzzes).toBe(0);
  await page.clock.runFor(11_000);
  await expect(page.getByText("Time up!")).toBeVisible();
  expect((await seen(page)).buzzes).toBe(3);

  await button(page, "Start presenting").click();
  await page.clock.runFor(121_000);
  await expect(page.getByRole("heading", { name: "Time up!" })).toBeVisible();
  expect((await seen(page)).buzzes).toBe(6);
});

test("a shared link has a picture and a title", async ({ page, request }) => {
  for (const path of ["/", "/games/impostor/play"]) {
    await page.goto(path);
    const tag = (name: string) =>
      page.locator(`meta[property="${name}"]`).first().getAttribute("content");
    expect(await tag("og:title")).toContain(path === "/" ? "Let's Play" : "Impostor");
    expect(await tag("og:description")).toBeTruthy();
    const url = new URL((await tag("og:image"))!);
    const picture = await request.get(url.pathname + url.search);
    expect(picture.headers()["content-type"]).toBe("image/png");
    // WhatsApp leaves out big pictures.
    expect((await picture.body()).length).toBeLessThan(300_000);
  }
});
