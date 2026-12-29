import { definePrompts } from "@/core/content/definePrompts";

/** Every prompt should be something a person can act out without speaking. */
const source = {
  "Nigerian life": {
    easy: ["Eating pounded yam", "Spraying money", "Fetching water", "Killing a mosquito", "Stuck in traffic", "Dancing at an owambe"],
    medium: ["Pulling a generator to start it", "NEPA taking light", "Chasing a danfo", "Pricing meat at the market", "Hiding from the landlord", "Tying a gele", "Balancing a load on your head"],
    hard: ["Collecting a second party pack", "A bus conductor with no change", "An auntie asking when you will marry", "NYSC morning drill"],
  },
  Actions: {
    easy: ["Brushing your teeth", "Taking a selfie", "Sneezing", "Driving a car", "Bathing with a bucket"],
    medium: ["Threading a needle", "Ironing clothes", "Walking in heels", "Blowing up a balloon", "Changing a baby's nappy"],
    hard: ["Looking for network", "Pretending to be asleep", "Forgetting your PIN", "Eating something too hot"],
  },
  Animals: {
    easy: ["Chicken", "Goat", "Monkey", "Snake", "Elephant"],
    medium: ["Agama lizard", "Mosquito", "Crab", "Peacock"],
    hard: ["Chameleon", "Tortoise", "Vulture"],
  },
  Jobs: {
    easy: ["Doctor", "Footballer", "Barber", "Chef"],
    medium: ["Tailor", "Traffic warden", "DJ", "Pilot", "Photographer"],
    hard: ["Wedding MC", "Suya seller", "Newsreader", "Security guard at the gate"],
  },
  Food: {
    easy: ["Ice cream", "Banana", "Noodles", "Roasted corn"],
    medium: ["Suya", "Coconut", "Pepper soup", "Sugar cane"],
    hard: ["Puff-puff", "Okra soup", "Agege bread"],
  },
  Places: {
    easy: ["Beach", "Gym", "Swimming pool", "Church"],
    medium: ["Airport", "Hair salon", "Cinema", "Petrol station"],
    hard: ["Bank queue", "Dentist", "Lift"],
  },
  Sports: {
    easy: ["Football", "Boxing", "Swimming", "Basketball"],
    medium: ["Table tennis", "Weightlifting", "Skipping rope", "Penalty shootout"],
    hard: ["Relay race", "Ayo", "Goalkeeper"],
  },
  "Movies and TV": {
    easy: ["Titanic", "Spider-Man", "The Lion King", "Superman"],
    medium: ["Black Panther", "King of Boys", "Big Brother Naija", "Squid Game"],
    hard: ["The Wedding Party", "Jenifa's Diary", "Nollywood villain laughing"],
  },
  Music: {
    easy: ["Singing in the shower", "Playing the drums", "Choir"],
    medium: ["Talking drum", "Karaoke", "Trumpet", "Fela Kuti"],
    hard: ["Forgetting the lyrics on stage", "Orchestra conductor", "Air guitar"],
  },
} as const;

export const { categories, prompts } = definePrompts("charades", source, (text) =>
  text === "Church" || text === "Choir" ? "religion" : undefined,
);
