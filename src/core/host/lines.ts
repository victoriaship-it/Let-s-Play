/** What Auntie says between rounds. `{name}` is whoever did best. */
export const AUNTIE_LINES = {
  round: [
    "Well done, {name}. Your mother must hear about this.",
    "{name}, don't let it enter your head.",
    "Clap for {name}. Not too loud, the neighbours are sleeping.",
    "I knew {name} would do it. I told everybody.",
    "{name}, eat something before the next one.",
    "In my time, we did this without a phone.",
    "Somebody should bring {name} a cold malt.",
    "I'm not saying {name} is cheating. I'm only watching.",
  ],
  tied: [
    "More than one winner? Share the malt.",
    "You people planned this together.",
    "Two captains in one ship. Let's see.",
  ],
  nobody: [
    "Nobody? So I dressed up for this?",
    "Zero points. And you people went to school.",
    "Let's pretend that round didn't happen.",
    "Drink water and try again.",
  ],
  won: [
    "{name} won! Who is cooking for the champion?",
    "{name}, come and take a picture with me.",
    "It's {name}! I was praying for this person quietly.",
    "{name} has finished everybody. Go and rest.",
  ],
  lost: [
    "{name} was sent by me. Now you know.",
    "You lost to {name}? I'll keep it between us.",
    "{name} doesn't even have thumbs for this. Try again.",
  ],
  draw: ["A draw? Fight it out properly, please.", "Nobody won. Share the meat equally."],
} as const satisfies Record<string, readonly string[]>;

export type AuntieMoment = keyof typeof AUNTIE_LINES;
