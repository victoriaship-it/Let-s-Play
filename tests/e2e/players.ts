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

const GROUPS: [group: string, games: string[]][] = [
  ["Act and guess", ["Charades", "Say It Like", "Impostor"]],
  [
    "Talk your way out",
    [
      "PowerPoint Party",
      "Make It Make Sense",
      "Debate Arena",
      "Pitch Me If You Can",
      "Family Meeting",
    ],
  ],
];

/** On the Games page: opens the right group, then the game. */
export async function pickGame(page: Page, game: string) {
  const group = GROUPS.find(([, games]) => games.includes(game))![0];
  await page.getByRole("button", { name: group }).click();
  await page.getByRole("link", { name: `Play ${game}` }).click();
}
