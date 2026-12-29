import type { Prompt, SensitiveSubject } from "@/core/types";

const topics: Record<string, readonly string[]> = {
  Friendship: [
    "Why I would be the worst person to take on a road trip",
    "Ranking my friends by who would survive a zombie apocalypse",
    "Why my friend should never be allowed to manage a country",
    "Why I would never trust my friend with my secrets",
    "Ranking everyone here by their chances of becoming famous",
    "Which of us would sell the others for free jollof?",
    "How to borrow money from a friend and remain friends",
    "Signs that your friend is only here for the food",
    "Who in this room is most likely to reply 'on my way' from the bathroom?",
    "Why every friend group needs one unserious person",
  ],
  "Love and dating": [
    "Why being single is a full-time job",
    "Why my friend would make a terrible spouse",
    "How to know the talking stage has become a career",
    "Why 'wyd' should be a punishable offence",
    "A business plan for finding me a partner before December ends",
    "Red flags I have personally ironed and worn",
    "Why couples should submit a joint report every quarter",
    "The correct way to toast somebody at a filling station",
  ],
  Family: [
    "How to survive the question 'when will you marry?'",
    "Why my mother's slipper deserves a place in the Olympics",
    "The science of an African parent calling you from another room to pass the remote",
    "What 'we have rice at home' really means",
    "An investigation into the ice cream container with no ice cream",
    "Why the visitors' plates should finally be released to the public",
    "How to leave a family function in under three hours",
    "Which auntie runs the family, and how she took power",
    "The hidden economy of money 'kept for you' by your mother",
  ],
  "Work and money": [
    "Why my salary and I are in a long-distance relationship",
    "How to look busy in a meeting that should have been an email",
    "A proposal to make Monday optional",
    "Where my money goes between the 25th and the 27th",
    "Why 'per my last email' is violence",
    "How I plan to become a billionaire by next Thursday",
    "Why the office fridge needs its own police station",
    "My five-year plan, which I am making up right now",
  ],
  "Nigerian life": [
    "Why Nigerian weddings need a half-time break",
    "How to win an argument with a Lagos bus conductor",
    "Why 'I'm five minutes away' is our national lie",
    "The full history of NEPA taking light at the worst possible time",
    "Why party jollof tastes better than your own",
    "How to spray money when you only have five hundred naira",
    "Why Lagos traffic should count as work experience",
    "A formal apology to my village people",
    "How to price anything at the market without shame",
    "Why the generator is the real head of the house",
    "Protocol for collecting a second party pack",
  ],
  "Hot takes": [
    "Why amala is the most emotionally mature swallow",
    "Pineapple on pizza is not the real problem in this country",
    "Why voice notes longer than one minute should be taxed",
    "Birthdays should be celebrated once every four years",
    "Why bathing in the harmattan is a personal decision",
    "Indomie is a balanced diet, and I will prove it",
    "Why beans deserves an apology from all of us",
    "Nobody actually enjoys the beach",
  ],
  "Conspiracy theories": [
    "Evidence that my friend is secretly a villain",
    "Who is really behind the missing half of every pair of socks?",
    "Mosquitoes know your name, and here is the proof",
    "Goats are pretending not to understand us",
    "The truth about why the meat always finishes before the rice",
    "Tailors are part of a secret organisation",
    "My phone waits until I need it before the battery dies",
    "The agama lizard is nodding at something. But what?",
  ],
  "Pop culture": [
    "Why every Nollywood villain needs a bigger staircase",
    "A masterclass in dramatic crying near a window",
    "Pitch a new Big Brother house where everyone is an auntie",
    "Why our group chat deserves its own series",
    "How to become a celebrity using only a ring light",
    "The Nollywood film of my life, and who I refuse to cast",
    "Why the DJ should ask my permission before changing the song",
  ],
  "Everyday matters": [
    "How to enter a room and forget why you came, professionally",
    "Why the snooze button is my closest friend",
    "The correct order for bathing, eating and lying about being ready",
    "How to return a wave that was not for you",
    "Why plastic bags must live inside another plastic bag",
    "A guide to pretending you remember somebody's name",
    "Why I have 47 tabs open and I need all of them",
    "How to open a noisy snack in a quiet place",
  ],
  "What if": [
    "Which of us would get arrested first, and why?",
    "What if chickens were our landlords?",
    "What if you had to dance before every bank transfer?",
    "What if naps were a national sport?",
    "What if your search history was read out at your wedding?",
    "What if we had to live in this room for a year?",
    "What if generators ran on gossip?",
    "What if everyone here became president for one day?",
  ],
  "Society's problems": [
    "People who recline their seat, and how to heal them",
    "Why queues in this country need a referee",
    "Ending the crisis of people who chew loudly",
    "What to do about friends who say 'let's split it equally'",
    "Why campaign promises should come with a receipt",
    "How one microphone can delay a whole church programme",
    "Rescuing the family WhatsApp group from broadcast messages",
    "The urgent need to regulate people who clap when the plane lands",
  ],
  "Ridiculous theories": [
    "Convincing everyone that an ordinary object is revolutionary",
    "Plantain can predict the future",
    "The moon is overrated, and I have a replacement",
    "Sleep was invented by mattress sellers",
    "Every chair has a personality",
    "Your left shoe is the leader",
    "Why the best meetings happen in the kitchen",
    "Suya is a form of therapy",
  ],
};

const topicSubjects: Record<string, SensitiveSubject> = {
  "Why my friend should never be allowed to manage a country": "politics",
  "What if everyone here became president for one day?": "politics",
  "Why campaign promises should come with a receipt": "politics",
  "How one microphone can delay a whole church programme": "religion",
};

const slug = (text: string) =>
  text
    .normalize("NFD")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export const categories: readonly string[] = Object.keys(topics);

export const prompts: readonly Prompt[] = categories.flatMap((category) =>
  topics[category]!.map((text) => ({
    id: `ppt:${slug(text)}`,
    text,
    category,
    subject: topicSubjects[text],
  })),
);
