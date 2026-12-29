import type { Prompt, SensitiveSubject } from "@/core/types";

type Level = NonNullable<Prompt["difficulty"]>;
type Words = Record<Level, readonly string[]>;

/**
 * Secret words by category. A good word is one everybody in the room can give a clue about.
 * The id comes from the category and word, so adding or removing words never disturbs the others.
 */
const words: Record<string, Words> = {
  Food: {
    easy: ["Jollof rice", "Suya", "Puff-puff", "Indomie", "Pounded yam", "Akara"],
    medium: ["Ofada rice", "Moi moi", "Shawarma", "Boli", "Pepper soup"],
    hard: ["Abacha", "Kilishi", "Ogbono soup"],
  },
  "Nigerian life": {
    easy: ["Owambe", "NEPA", "Danfo", "Aso ebi", "Generator", "Traffic"],
    medium: ["Spraying money", "Village people", "Bride price", "NYSC camp", "Area boys", "Sachet water"],
    hard: ["Ajo", "Black tax", "Introduction ceremony", "Hall party souvenir"],
  },
  Places: {
    easy: ["Airport", "Market", "Beach", "Hospital", "Cinema"],
    medium: ["Barbing salon", "Petrol station", "Boarding school", "Viewing centre"],
    hard: ["Passport office", "Third Mainland Bridge", "Buka"],
  },
  Cities: {
    easy: ["Lagos", "Abuja", "London", "Dubai"],
    medium: ["Ibadan", "Port Harcourt", "Accra"],
    hard: ["Jos", "Calabar", "Johannesburg"],
  },
  Countries: {
    easy: ["Nigeria", "Ghana", "Canada", "South Africa"],
    medium: ["Brazil", "Egypt", "Japan"],
    hard: ["Cameroon", "Jamaica"],
  },
  Animals: {
    easy: ["Goat", "Chicken", "Lion", "Mosquito"],
    medium: ["Agama lizard", "Tortoise", "Cockroach"],
    hard: ["Grasscutter", "Vulture"],
  },
  "Movies and TV": {
    easy: ["Big Brother Naija", "Titanic", "Black Panther"],
    medium: ["The Wedding Party", "King of Boys", "Tinsel", "Squid Game"],
    hard: ["Living in Bondage", "Super Story", "Jenifa's Diary"],
  },
  Celebrities: {
    easy: ["Burna Boy", "Wizkid", "Davido", "Beyoncé"],
    medium: ["Genevieve Nnaji", "Funke Akindele", "Tiwa Savage"],
    hard: ["Fela Kuti", "Nkem Owoh", "Patience Ozokwor"],
  },
  Music: {
    easy: ["Afrobeats", "Microphone", "DJ"],
    medium: ["Talking drum", "Karaoke", "Choir"],
    hard: ["Fuji music", "Saxophone"],
  },
  Sports: {
    easy: ["Football", "Super Eagles", "Swimming"],
    medium: ["Penalty shootout", "Table tennis", "Referee"],
    hard: ["Ayo", "Relay race"],
  },
  Jobs: {
    easy: ["Doctor", "Teacher", "Police officer", "Tailor"],
    medium: ["Pastor", "Politician", "Make-up artist", "Landlord"],
    hard: ["Wedding MC", "Customs officer", "Bus conductor"],
  },
  Objects: {
    easy: ["Phone charger", "Umbrella", "Mirror", "Pillow"],
    medium: ["Wrapper", "Mortar and pestle", "Power bank", "Standing fan"],
    hard: ["Ice cream container", "Chewing stick", "Stabiliser"],
  },
  Brands: {
    easy: ["Coca-Cola", "Nike", "Apple", "MTN"],
    medium: ["Peak Milk", "Dangote", "Gala"],
    hard: ["Robb", "Tom Tom"],
  },
};

const subjects: Record<string, SensitiveSubject> = {
  Pastor: "religion",
  Choir: "religion",
  Politician: "politics",
};

const slug = (text: string) =>
  text
    .normalize("NFD")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-");

export const categories: readonly string[] = Object.keys(words);

export const prompts: readonly Prompt[] = categories.flatMap((category) =>
  (["easy", "medium", "hard"] as const).flatMap((difficulty) =>
    words[category]![difficulty].map((text) => ({
      id: `impostor:${slug(category)}:${slug(text)}`,
      text,
      category,
      difficulty,
      subject: subjects[text],
    })),
  ),
);
