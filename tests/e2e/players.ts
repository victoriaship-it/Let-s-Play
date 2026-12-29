import type { Page } from "@playwright/test";

/** Opens the Players page and fills it up to this many numbered players. */
export async function fillWithNumbers(page: Page, count: number) {
  await page.goto("/players");
  const shown = page.getByLabel("Number of players");
  for (;;) {
    const now = parseInt(await shown.innerText());
    if (now === count) break;
    await page
      .getByRole("button", { name: now < count ? "One player more" : "One player fewer" })
      .click();
  }
  await page.getByRole("button", { name: "Fill with numbers" }).click();
}
