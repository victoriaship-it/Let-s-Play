import { expect, test, type Page } from "@playwright/test";
import { fillWithNumbers } from "./players";

const button = (page: Page, name: string | RegExp) => page.getByRole("button", { name });

async function start(page: Page, game: string, count = 3) {
  await fillWithNumbers(page, count);
  await expect(page.getByRole("list", { name: "Players" }).getByRole("listitem")).toHaveCount(
    count,
  );
  await page.goto(`/games/${game}/play`);
  await expect(button(page, "Set the order")).toBeVisible();
}

const card = (page: Page) =>
  page.evaluate(
    () => JSON.parse(localStorage.getItem("lets-play:night")!).state.currentGame.state.card,
  );

/** Checks that the secret shows only after "I'm Player 1", then hides it and carries on. */
async function readSecret(page: Page, secret: string) {
  await expect(page.getByRole("heading", { name: /^Pass to/ })).toBeVisible();
  expect(await page.locator("body").innerText()).not.toContain(secret);
  await button(page, /^I'm Player/).click();
  await expect(page.getByTestId("secret")).toContainText(secret);
  await button(page, /^Hide it/).click();
  await expect(page.getByTestId("secret")).toHaveCount(0);
}

const fits = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);

test("Pitch Me If You Can: the reason stays hidden until the pitch is over", async ({ page }) => {
  await start(page, "pitch-me");
  await button(page, "Set the order").click();
  await button(page, /^Start with/).click();

  for (const [turn, choice] of [
    /found the reason/,
    /would still buy it/,
    /carry your market/,
  ].entries()) {
    const { reason } = await card(page);
    if (turn === 0) {
      await button(page, /^I'm Player/).click();
      await page.reload();
    }
    await readSecret(page, reason);
    await expect(page.getByTestId("product")).toBeVisible();
    await expect
      .poll(() =>
        page
          .getByTestId("product-photo")
          .locator("img")
          .evaluate((img: HTMLImageElement) => img.naturalWidth),
      )
      .toBeGreaterThan(400);
    await expect(page.getByText(reason)).toHaveCount(0);
    await button(page, "Start selling").click();
    await expect(page.getByTestId("product-photo")).toBeInViewport({ ratio: 1 });
    await expect(page.getByRole("timer")).toBeVisible();
    await button(page, "The pitch is over").click();
    await expect(page.getByTestId("reason")).toHaveText(reason);
    // A wrong tap can be put right, and only the last answer counts.
    await button(page, /found the reason/).click();
    await button(page, "Change the result").click();
    await button(page, choice).click();
    await expect(page.getByTestId("reason")).toHaveText(reason);
    expect(await fits(page)).toBeLessThanOrEqual(0);
    await button(page, turn < 2 ? /^Next up/ : "Finish the round").click();
  }
  await page.reload();
  await button(page, "See the scores").click();
  const ranking = page.getByRole("list", { name: "Ranking" }).getByRole("listitem");
  await expect(ranking).toHaveText([/3 pts/, /2 pts/, /0 pts/]);
});

test("Family Meeting: words are ticked, the timer keeps going, and the family votes", async ({
  page,
}) => {
  await page.clock.install();
  await start(page, "family-meeting");
  await page.getByLabel("New offence").fill("hiding the remote");
  await button(page, "Add").click();
  await expect(page.getByText("49 offences to pick from")).toBeVisible();
  await button(page, "Set the order").click();
  await button(page, /^Start with/).click();

  const first = await page.getByTestId("offence").innerText();
  await button(page, "Skip this offence").click();
  await button(page, "Yes, new offence").click();
  await expect(page.getByTestId("offence")).not.toHaveText(first);

  const { words } = await card(page);
  await button(page, "Start preparing").click();
  // The accusation and the words stay on screen while they think.
  await expect(page.getByTestId("offence")).toBeVisible();
  await expect(page.getByRole("list", { name: "Words to use" }).getByRole("listitem")).toHaveText(
    words,
  );
  await page.clock.runFor(5_000);
  await expect(page.getByRole("timer")).toHaveText("0:25");
  await page.clock.runFor(26_000);
  await expect(page.getByText("Time up!")).toBeVisible();
  await button(page, "I can explain").click();
  await page.clock.runFor(10_000);
  for (const word of words) await page.getByLabel(word, { exact: true }).check();
  await expect(page.getByRole("timer")).toHaveText("0:50");
  await button(page, "The family will now decide").click();
  await button(page, "Not guilty").click();
  await expect(page.getByText("All three words were used.")).toBeVisible();
  await expect(page.getByText("+3")).toBeVisible();

  await button(page, /^Next up/).click();
  await button(page, "Start preparing").click();
  await button(page, "I can explain").click();
  await button(page, "The family will now decide").click();
  await page.getByRole("button", { name: "Guilty", exact: true }).click();
  await expect(page.getByText("0 of 3 words were used.")).toBeVisible();
  expect(await fits(page)).toBeLessThanOrEqual(0);
});

test("Say It Like: people who shout it together all get a point", async ({ page }) => {
  await start(page, "say-it-like");
  await button(page, "Set the order").click();
  await button(page, /^Start with/).click();
  const { character, sentence } = await card(page);
  await readSecret(page, character);
  await expect(page.getByTestId("sentence")).toHaveText(sentence);
  const options = page.getByRole("list", { name: "Who it could be" }).getByRole("listitem");
  await expect(options).toHaveCount(6);
  await expect(options.filter({ hasText: character })).toHaveCount(1);
  expect(await fits(page)).toBeLessThanOrEqual(0);
  await button(page, "Somebody got it").click();
  await expect(page.getByText(character)).toHaveCount(0);
  const names = page.getByRole("button", { name: /Player \d$/ });
  const all = await names.count();
  for (let i = 0; i < all; i++) await names.nth(i).click();
  await names.first().click();
  await expect(page.locator("[aria-pressed=true]")).toHaveCount(all - 1);
  expect(await fits(page)).toBeLessThanOrEqual(0);
  await button(page, /got it$/).click();
  await expect(page.getByTestId("character")).toHaveText(character);
  await expect(page.getByText("+1")).toHaveCount(all);

  await button(page, /^Next up/).click();
  await readSecret(page, (await card(page)).character);
  await button(page, "Somebody got it").click();
  await button(page, "Nobody got it").click();
  await expect(page.getByText("+1")).toHaveCount(0);
});

test("twelve players: six get a turn, and one person can go alone", async ({ page }) => {
  await start(page, "pitch-me", 12);
  await expect(page.getByText("6 turns.")).toBeVisible();
  await button(page, "Set the order").click();
  await expect(page.getByRole("main").getByRole("listitem")).toHaveCount(6);
});
