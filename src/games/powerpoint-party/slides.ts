import type { Prompt } from "@/core/types";
import { moreSlides } from "./moreSlides";

export const SLIDE_TYPES = [
  "dramatic-title",
  "fake-chart",
  "suspicious-diagram",
  "made-up-statistic",
  "expert-advice",
  "before-and-after",
  "timeline",
  "unexpected-object",
  "breaking-news",
  "photo",
  "chat",
  "review",
  "agreement",
  "closing-demand",
] as const;

export type SlideType = (typeof SLIDE_TYPES)[number];

export type SlideContent =
  | { type: "dramatic-title"; title: string; body: string }
  | { type: "fake-chart"; title: string; chart: "bar" | "pie"; data: [label: string, value: number][] }
  | { type: "suspicious-diagram"; title: string; steps: string[] }
  | { type: "made-up-statistic"; figure: string; title: string; source: string }
  | { type: "expert-advice"; title: string; expert: string }
  | { type: "before-and-after"; title: string; before: string; after: string; labels?: [string, string] }
  | { type: "timeline"; title: string; events: [when: string, what: string][] }
  | { type: "unexpected-object"; object: string; title: string }
  | { type: "breaking-news"; title: string; body: string }
  /** `photo` is the name of a picture in public/products. Its credit is on /credits. */
  | { type: "photo"; photo: string; title: string }
  | { type: "chat"; title: string; messages: [who: string, text: string][] }
  | { type: "review"; title: string; stars: number; body: string }
  | { type: "agreement"; title: string; terms: string[] }
  | { type: "closing-demand"; title: string; body: string };

/** What a talk can open and close with. Two kinds of each, so talks do not all look the same. */
export const OPENERS: readonly SlideType[] = ["dramatic-title", "breaking-news"];
export const CLOSERS: readonly SlideType[] = ["closing-demand", "agreement"];

export type Slide = SlideContent & { id: string };

/** Slides must work with any topic, so none of them says what the talk is about. */
const content: readonly SlideContent[] = [
  // Dramatic titles
  { type: "dramatic-title", title: "They told me not to share this", body: "So I made slides." },
  { type: "dramatic-title", title: "It started with one plate of rice", body: "It did not end there." },
  { type: "dramatic-title", title: "Please hold the person next to you", body: "What follows is not for the weak." },
  { type: "dramatic-title", title: "I have lost friends over this", body: "I gained better ones." },
  { type: "dramatic-title", title: "The truth has entered the room", body: "It did not remove its shoes." },
  { type: "dramatic-title", title: "Years of research. Zero funding.", body: "One powerful conclusion." },
  { type: "dramatic-title", title: "My people, we have been deceived", body: "And I have the receipts." },
  { type: "dramatic-title", title: "Everything you know is wrong", body: "Especially you. Yes, you." },
  { type: "dramatic-title", title: "Before I begin, lock the door", body: "Nobody leaves until I finish." },
  { type: "dramatic-title", title: "My lawyer said I should not", body: "I do not have a lawyer." },
  { type: "dramatic-title", title: "This matter pass me", body: "But I will still explain it." },
  { type: "dramatic-title", title: "A story of betrayal", body: "And light refreshments." },
  // Fake charts
  { type: "fake-chart", chart: "bar", title: "People who agree with me", data: [["Me", 98], ["Also me", 95], ["My mum", 60], ["You people", 4]] },
  { type: "fake-chart", chart: "pie", title: "Where the problem comes from", data: [["Village people", 55], ["Poor planning", 25], ["Vibes", 20]] },
  { type: "fake-chart", chart: "bar", title: "Stress level by day", data: [["Mon", 90], ["Wed", 70], ["Fri", 15], ["Owambe", 1]] },
  { type: "fake-chart", chart: "pie", title: "What I was thinking about", data: [["Food", 70], ["More food", 25], ["This topic", 5]] },
  { type: "fake-chart", chart: "bar", title: "Confidence compared with knowledge", data: [["Confidence", 100], ["Knowledge", 6]] },
  { type: "fake-chart", chart: "pie", title: "Reasons people disagree", data: [["Jealousy", 60], ["Hunger", 30], ["Facts", 10]] },
  { type: "fake-chart", chart: "bar", title: "Sweat produced per minute", data: [["Gym", 40], ["NEPA took light", 85], ["This talk", 100]] },
  { type: "fake-chart", chart: "pie", title: "How the budget was spent", data: [["Asun", 50], ["Transport to buy asun", 30], ["Miscellaneous asun", 20]] },
  { type: "fake-chart", chart: "bar", title: "Trust levels in this room", data: [["Before", 80], ["Now", 30], ["After slide 5", 2]] },
  { type: "fake-chart", chart: "bar", title: "Number of times I was warned", data: [["2023", 10], ["2024", 35], ["2025", 60], ["2026", 100]] },
  { type: "fake-chart", chart: "pie", title: "Who is to blame?", data: [["Not me", 90], ["Somebody here", 10]] },
  // Suspicious diagrams
  { type: "suspicious-diagram", title: "How it all connects", steps: ["A small lie", "Somebody's uncle", "Free food", "Total collapse"] },
  { type: "suspicious-diagram", title: "The cycle nobody talks about", steps: ["Hope", "Confidence", "Disgrace", "Hope again"] },
  { type: "suspicious-diagram", title: "Our decision process", steps: ["Think", "Do not think", "Do it anyway", "Blame NEPA"] },
  { type: "suspicious-diagram", title: "Follow the money", steps: ["Your account", "POS stand", "???", "Asun"] },
  { type: "suspicious-diagram", title: "Chain of command", steps: ["Grandma", "The goat", "Daddy", "Everybody else"] },
  { type: "suspicious-diagram", title: "How information travels", steps: ["A secret", "One auntie", "Family WhatsApp", "Canada"] },
  { type: "suspicious-diagram", title: "Stages of acceptance", steps: ["Laughing", "Not laughing", "Sweating", "Agreeing with me"] },
  { type: "suspicious-diagram", title: "My proven method", steps: ["Start", "Panic", "Snack", "Success"] },
  { type: "suspicious-diagram", title: "What they do not want you to see", steps: ["Point A", "A closed door", "A second closed door", "A goat"] },
  { type: "suspicious-diagram", title: "Root cause analysis", steps: ["The problem", "The real problem", "You", "Still you"] },
  { type: "suspicious-diagram", title: "How trust is built", steps: ["Greet well", "Bring meat", "Say nothing", "Bring more meat"] },
  // Made-up statistics
  { type: "made-up-statistic", figure: "9 in 10", title: "people nodded without understanding", source: "Source: I was watching you" },
  { type: "made-up-statistic", figure: "147%", title: "increase since last Tuesday", source: "Source: trust me" },
  { type: "made-up-statistic", figure: "3", title: "people in this room already know the truth", source: "Source: their faces" },
  { type: "made-up-statistic", figure: "0", title: "goats were consulted", source: "Source: the goats" },
  { type: "made-up-statistic", figure: "82%", title: "of problems disappear after eating", source: "Source: my stomach" },
  { type: "made-up-statistic", figure: "₦14.50", title: "is all it would take to fix this", source: "Source: 1987 prices" },
  { type: "made-up-statistic", figure: "1 in 4", title: "of you is the problem. Look around.", source: "Source: ongoing investigation" },
  { type: "made-up-statistic", figure: "6 hours", title: "lost every day to saying 'I'm coming'", source: "Source: I'm coming" },
  { type: "made-up-statistic", figure: "100%", title: "of experts are tired", source: "Source: the experts, lying down" },
  { type: "made-up-statistic", figure: "2.5", title: "aunties are needed to solve this", source: "Source: Auntie, Auntie and half of Auntie" },
  { type: "made-up-statistic", figure: "Minus 7", title: "That is the number. I will not explain it.", source: "Source: classified" },
  // "Expert" advice
  { type: "expert-advice", title: "If it can shake, it can fall. If it falls, leave it.", expert: "Professor of Balance, University of My Street" },
  { type: "expert-advice", title: "Drink water and mind who is watching you drink it.", expert: "Dr. Somebody's Uncle" },
  { type: "expert-advice", title: "I have seen this before. It ended in tears and small chops.", expert: "Retired wedding MC" },
  { type: "expert-advice", title: "Never do on an empty stomach what you can blame on hunger.", expert: "Chief Nutrition Officer, Mama Put" },
  { type: "expert-advice", title: "My child, sit down. No, not there.", expert: "Every auntie, at every party" },
  { type: "expert-advice", title: "The answer is inside you. Also inside the freezer.", expert: "Spiritual refrigerator technician" },
  { type: "expert-advice", title: "I did not read the report, but I support it fully.", expert: "Senior consultant" },
  { type: "expert-advice", title: "Enter with confidence. Leave through the back.", expert: "Professional party guest" },
  { type: "expert-advice", title: "When two elephants fight, record it.", expert: "Head of Content, my phone" },
  { type: "expert-advice", title: "It is not a mistake if you do it twice.", expert: "My tailor" },
  { type: "expert-advice", title: "Change is good. Give me my change.", expert: "Danfo passenger, back row" },
  // Before and after
  { type: "before-and-after", title: "The results speak for themselves", before: "Peace of mind", after: "A group chat with 340 messages" },
  { type: "before-and-after", title: "What I ordered. What I got.", before: "Elegance", after: "Curtain material" },
  { type: "before-and-after", title: "My transformation", before: "Shy, humble, quiet", after: "Holding a microphone nobody gave me" },
  { type: "before-and-after", title: "One week later", before: "A simple plan", after: "Three committees and a treasurer" },
  { type: "before-and-after", title: "The effect on the family", before: "Talking", after: "Talking, but louder" },
  { type: "before-and-after", title: "Life since the discovery", before: "8 hours of sleep", after: "Staring at the ceiling fan" },
  { type: "before-and-after", title: "Same person, I promise", before: "'I'm not hungry'", after: "Holding two plates" },
  { type: "before-and-after", title: "The impact on my bank account", before: "₦50,000", after: "A debit alert and a prayer" },
  { type: "before-and-after", title: "Public opinion", before: "'That can never work'", after: "'I always believed in you'" },
  { type: "before-and-after", title: "The room", before: "Full of doubters", after: "Full of doubters, but clapping" },
  { type: "before-and-after", title: "The scientific process", before: "A question", after: "A bigger question, with pepper" },
  // Timelines
  { type: "timeline", title: "How we got here", events: [["1960", "All was calm"], ["1999", "Somebody touched it"], ["Yesterday", "Chaos"], ["Today", "This talk"]] },
  { type: "timeline", title: "My journey", events: [["8:00", "Woke up"], ["8:01", "Regretted it"], ["14:00", "Became an expert"], ["Now", "Look at me"]] },
  { type: "timeline", title: "The next ten years", events: [["2027", "People laugh"], ["2030", "People listen"], ["2036", "Statue of me"]] },
  { type: "timeline", title: "Events of that night", events: [["19:00", "Arrived early"], ["22:00", "Event started"], ["22:05", "The incident"], ["22:06", "I was never there"]] },
  { type: "timeline", title: "A brief history of denial", events: [["Monday", "'It's not me'"], ["Tuesday", "'It was a joke'"], ["Wednesday", "'Who told you?'"]] },
  { type: "timeline", title: "Project plan", events: [["Week 1", "Vibes"], ["Week 2", "More vibes"], ["Week 3", "Deadline"], ["Week 4", "New vibes"]] },
  { type: "timeline", title: "The rise and fall", events: [["January", "Gym membership"], ["February", "Silence"], ["December", "Fitted agbada, no longer fitted"]] },
  { type: "timeline", title: "What the ancestors knew", events: [["Long ago", "They warned us"], ["Not so long ago", "We laughed"], ["Now", "Who is laughing?"]] },
  { type: "timeline", title: "Phases of the investigation", events: [["Phase 1", "Ask questions"], ["Phase 2", "Get insulted"], ["Phase 3", "Eat"], ["Phase 4", "Close the case"]] },
  { type: "timeline", title: "The food arrives", events: [["12:00", "'It's almost ready'"], ["15:00", "'It's on fire' (good)"], ["17:00", "'It's on fire' (bad)"]] },
  { type: "timeline", title: "Important dates", events: [["14 March", "Nothing"], ["15 March", "Everything"], ["16 March", "We do not discuss it"]] },
  // Unexpected objects
  { type: "unexpected-object", object: "🐐", title: "Our lead investigator" },
  { type: "unexpected-object", object: "🪑", title: "It has seen everything" },
  { type: "unexpected-object", object: "🧅", title: "The key to the whole matter" },
  { type: "unexpected-object", object: "🩴", title: "Exhibit A. It can fly." },
  { type: "unexpected-object", object: "🪣", title: "This is where I got the idea" },
  { type: "unexpected-object", object: "🍌", title: "Not a banana. Look closely." },
  { type: "unexpected-object", object: "🧹", title: "Please welcome our sponsor" },
  { type: "unexpected-object", object: "🐓", title: "He was supposed to give this talk" },
  { type: "unexpected-object", object: "🛞", title: "The solution. Any questions?" },
  { type: "unexpected-object", object: "🥚", title: "Handle this slide with care" },
  { type: "unexpected-object", object: "📻", title: "It only plays when nobody is home" },
  // Closing demands
  { type: "closing-demand", title: "I will now accept transfers", body: "No POS. No stories." },
  { type: "closing-demand", title: "Stand up if you agree", body: "Remain standing until I say so." },
  { type: "closing-demand", title: "Apologise to me", body: "One by one. Start from the left." },
  { type: "closing-demand", title: "Bring me the biggest piece of meat", body: "You know what you did." },
  { type: "closing-demand", title: "Sign the petition", body: "The petition is your phone. Unlock it." },
  { type: "closing-demand", title: "Name your first child after this talk", body: "The second one too." },
  { type: "closing-demand", title: "No questions, please", body: "Only applause. Loud applause." },
  { type: "closing-demand", title: "Go home and tell your people", body: "But first, wash the plates." },
  { type: "closing-demand", title: "Vote for me", body: "I promise light, water and small chops." },
  { type: "closing-demand", title: "Somebody get me a cold drink", body: "Greatness is thirsty work." },
  { type: "closing-demand", title: "Repeat after me", body: "'We were wrong. You were right.'" },
  { type: "closing-demand", title: "Meet me outside", body: "For group photographs." },
  ...moreSlides,
];

export const slides: readonly Slide[] = content.map((slide, index) => {
  const number = content.slice(0, index).filter((other) => other.type === slide.type).length + 1;
  return { ...slide, id: `slide:${slide.type}:${number}` };
});

export const getSlide = (id: string) => slides.find((slide) => slide.id === id);

/** Slides in the shape of the shared picker, so they are not repeated during the night either. */
export const slidePrompts: readonly Prompt[] = slides.map((slide) => ({
  id: slide.id,
  text: slide.type,
  category: slide.type,
}));
