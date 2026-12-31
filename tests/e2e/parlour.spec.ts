import { expect, test, type Page } from "@playwright/test";

const button = (page: Page, name: string) => page.getByRole("button", { name });

test("people in the living room answer, get tired of it, and come back", async ({ page }) => {
  await page.clock.install();
  await page.goto("/");
  const auntie = button(page, "Tap Auntie");
  await auntie.press("Enter");
  await expect(page.getByText("Auntie: Ah ah! Who touched me?")).toBeAttached();
  for (let i = 0; i < 4; i++) await auntie.press("Enter");
  await expect(auntie).toHaveAttribute("aria-disabled", "true");
  await page.clock.runFor(8000);
  await expect(auntie).toHaveAttribute("aria-disabled", "false");
});

for (const [time, light] of [
  ["2026-07-04T12:00:00", "on"],
  ["2026-07-04T21:30:00", "night"],
] as const) {
  test(`the light is ${light} at ${time.slice(11, 16)}`, async ({ page }) => {
    await page.clock.setFixedTime(new Date(time));
    await page.goto("/");
    await expect(page.locator(`[data-light="${light}"]`)).toBeVisible();
    await button(page, "Take the light").click();
    await expect(page.locator('[data-light="off"]')).toBeVisible();
  });
}

test("Auntie can be told to rest, and stays quiet", async ({ page }) => {
  await page.goto("/players");
  await button(page, "Fill with numbers").click();
  await page.goto("/games/debate-arena/play");
  const finish = async () => {
    await button(page, "Pick a topic and sides").click();
    await button(page, "Start preparing").click();
    await button(page, "you're up").click();
    while (await button(page, "Next: ").isVisible()) await button(page, "Next: ").click();
    await button(page, "Time to vote").click();
    await button(page, "For wins").click();
  };
  await finish();
  await expect(page.getByText(/convinced this court/)).toBeVisible();
  const host = page.getByRole("complementary", { name: "Auntie" });
  await expect(host).toBeVisible();
  await button(page, "Let Auntie rest").click();
  await expect(host).toHaveCount(0);
  await page.reload();
  await expect(button(page, "Call Auntie back")).toBeVisible();
});
