import { definePrompts } from "@/core/content/definePrompts";
import type { Slide, SlideContent } from "../powerpoint-party/slides";

/** A topic and the five slides written for it. The first opens the talk and the last closes it. */
type Deck = readonly [topic: string, ...slides: SlideContent[]];

const title = (title: string, body: string): SlideContent => ({ type: "dramatic-title", title, body });
const end = (title: string, body: string): SlideContent => ({ type: "closing-demand", title, body });
const bars = (title: string, ...data: [string, number][]): SlideContent => ({ type: "fake-chart", chart: "bar", title, data });
const pie = (title: string, ...data: [string, number][]): SlideContent => ({ type: "fake-chart", chart: "pie", title, data });
const steps = (title: string, ...steps: string[]): SlideContent => ({ type: "suspicious-diagram", title, steps });
const number = (figure: string, title: string, source: string): SlideContent => ({ type: "made-up-statistic", figure, title, source: `Source: ${source}` });
const quote = (title: string, expert: string): SlideContent => ({ type: "expert-advice", title, expert });
/** Write both sides as "Label: text". */
const compare = (title: string, before: string, after: string): SlideContent => {
  const [left, right] = [before, after].map((side) => {
    const [label, text] = side.split(/: (.*)/) as [string, string];
    return [label, text[0]!.toUpperCase() + text.slice(1)] as const;
  }) as [readonly [string, string], readonly [string, string]];
  return { type: "before-and-after", title, before: left[1], after: right[1], labels: [left[0], right[0]] };
};
const times = (title: string, ...events: [string, string][]): SlideContent => ({ type: "timeline", title, events });
const thing = (object: string, title: string): SlideContent => ({ type: "unexpected-object", object, title });

const source: Record<string, readonly Deck[]> = {
  "Nigerian life": [
    [
      "Why party jollof always beats home jollof",
      title("Same rice. Same pepper. Different destiny.", "Tonight we find out why."),
      pie("What is inside party jollof", ["Firewood smoke", 50], ["Other people's money", 30], ["Rice", 20]),
      compare("One recipe, two results", "Home: 'Is there no meat?'", "Party: 'Pack some for me'"),
      number("3", "plates before you ask whose party it is", "the caterer, who is tired"),
      end("Ban the gas cooker", "Firewood in every kitchen by Friday."),
    ],
    [
      "'I'm on my way' and other works of fiction",
      title("They have not left the house", "I have proof."),
      times("A normal journey", ["16:00", "'I'm on my way'"], ["16:30", "Enters the bathroom"], ["17:15", "'I'm in traffic'"], ["18:00", "Looks for shoes"]),
      bars("Where they really are", ["In bed", 70], ["Bathroom", 55], ["On the road", 3]),
      quote("Five minutes is a feeling. It is not a time.", "Head of Lateness, Lagos office"),
      end("Share your live location", "Now. All of you. I am waiting."),
    ],
    [
      "How to survive Lagos traffic with your sanity",
      title("I entered this road as a young person", "Look at me now."),
      steps("The five-kilometre journey", "Hope", "Third Mainland", "Gala", "Acceptance"),
      number("4 hours", "to travel a distance you can see", "my left leg"),
      thing("🥤", "Your only friend on that road"),
      end("Let us all move to the same street", "Nobody will travel again."),
    ],
    [
      "The generator is the true head of the family",
      title("When it speaks, everybody keeps quiet", "When it stops, everybody shouts."),
      bars("Who gets fed first", ["Generator", 100], ["Visitors", 60], ["Children", 25]),
      steps("How power changes hands", "NEPA leaves", "Everybody screams", "Daddy stands", "The generator decides"),
      compare("The mood in the house", "Off: a family meeting", "On: everybody charging phones"),
      end("Greet the generator every morning", "Bend properly. It knows."),
    ],
    [
      "How to price anything at the market",
      title("The first price is an insult", "Your answer must also be an insult."),
      steps("The method", "Laugh", "Say half", "Walk away slowly", "Get called back"),
      number("₦500", "is what I will pay for that, and for this one too", "my final final price"),
      quote("Customer, come. Why are you going? Come.", "Every trader, after you have walked four steps"),
      end("Everybody, practise the walk", "Slowly. Do not look back."),
    ],
    [
      "The correct way to spray money at a wedding",
      title("It is not about how much you have", "It is about how long it lasts."),
      number("₦5 notes", "can look like wealth from a distance", "the photographer"),
      bars("What people watch", ["Your hand", 90], ["Your dance", 45], ["The couple", 8]),
      times("The perfect spray", ["0:00", "Enter dancing"], ["0:30", "One note on the forehead"], ["2:00", "Turn round for the camera"], ["2:10", "Leave before it finishes"]),
      end("Stand up and spray me", "Transfer is also allowed."),
    ],
  ],
  Family: [
    [
      "The flying slipper: a weapon ahead of its time",
      title("It bends round corners", "Scientists have no answer."),
      thing("🩴", "Weight: light. Memory: long."),
      number("100%", "accuracy, without looking", "the back of my head"),
      compare("Mummy versus technology", "Drone: needs a battery", "Mummy: only needs to hear your voice"),
      end("Remove your slippers and drop them here", "For everybody's safety."),
    ],
    [
      "What is really inside the ice cream container",
      title("I opened it with joy", "I closed it as an adult."),
      pie("Contents of the container", ["Egusi", 45], ["Stew", 40], ["Buttons and thread", 15]),
      steps("Stages of opening it", "Joy", "The lid", "Pepper soup", "Trust issues"),
      quote("You people should label things. We will not label things.", "A mother, closing the freezer"),
      end("One minute of silence", "For all the ice cream that never was."),
    ],
    [
      "How to answer 'when will you marry?'",
      title("They waited until your mouth was full", "It was planned."),
      bars("Who asks the most", ["Aunties", 95], ["Uncles", 60], ["People who are divorced", 88]),
      compare("Two ways to answer", "Polite: 'Very soon, ma'", "Honest: 'After you buy the hall'"),
      times("The attack", ["12:00", "Greeting"], ["12:01", "'You have added weight'"], ["12:02", "The question"]),
      end("Ask me that question again", "I dare you. I have slides."),
    ],
    [
      "The missing piece of meat: my full investigation",
      title("There were six pieces in that pot", "I counted them. Twice."),
      times("The night of the crime", ["20:00", "Six pieces"], ["22:30", "Footsteps"], ["22:31", "A lid moves"], ["Morning", "Four pieces"]),
      bars("Suspects", ["My brother", 85], ["Daddy", 70], ["Me, the investigator", 40]),
      thing("🍖", "Exhibit A. We only recovered the bone."),
      end("Everybody breathe out", "I will come round and smell."),
    ],
    [
      "Why nobody may sit in the visitors' parlour",
      title("We own that room", "We have never been inside."),
      number("0", "family members have touched that chair", "the nylon still on it"),
      compare("Two kinds of people", "Family: stand there", "Visitors: 'Sit, sit, off the fan?'"),
      quote("Do not finish that Coke. It is for visitors.", "Mummy, smiling with her teeth closed"),
      end("I am a visitor now", "Bring me the good plate."),
    ],
    [
      "The money Mummy is keeping for you",
      title("She said 'let me help you keep it'", "That was 2009."),
      steps("Follow the money", "Uncle gives you", "Mummy smiles", "Her handbag", "Darkness"),
      bars("What it paid for", ["Your school fees, she says", 80], ["Lace", 65], ["You", 0]),
      number("₦46 million", "is what I am owed, with interest", "my calculator and my pain"),
      end("Call your mother now", "Put her on speaker. Let us settle it."),
    ],
  ],
  Friendship: [
    [
      "How to remove someone from the group chat with love",
      title("One of you has to go", "Stay calm. Look straight ahead."),
      pie("What they send", ["Forwarded messages", 60], ["Good morning flowers", 30], ["'Who is this?'", 10]),
      steps("The gentle way", "Mute", "New group", "New group name", "'Which group?'"),
      quote("This message was forwarded many times. So was my patience.", "Group admin, since 2016"),
      end("Everybody, open the group", "Let us vote. No crying."),
    ],
    [
      "The friend who never brings out their wallet",
      title("The bill came. They went to the toilet.", "This is a pattern."),
      times("When the bill arrives", ["21:00", "'Let's order more'"], ["21:40", "The bill"], ["21:41", "'My app is not opening'"]),
      bars("How often their bank app works", ["To receive", 100], ["To check football odds", 97], ["To pay", 2]),
      compare("What they said, what they meant", "Said: 'I'll sort you out'", "Meant: 'We shall both die like this'"),
      end("Bring out your phone and pay me", "The network is fine. I checked."),
    ],
    [
      "Which friend would survive in the village",
      title("No light. No Wi-Fi. One rooster.", "Only one of us comes back."),
      bars("Days before crying", ["The quiet one", 90], ["The gym one", 12], ["The soft life one", 1]),
      thing("🐓", "Your new alarm. There is no snooze."),
      steps("The soft life friend's first day", "Heels", "Mud", "A goat stares", "'Take me home'"),
      end("Point at who would cry first", "All together. One, two, three."),
    ],
    [
      "Why we must never let my friend sing again",
      title("It started as karaoke", "It became an emergency."),
      number("3", "dogs replied", "the neighbours, in writing"),
      compare("The song", "Before: a love song", "After: a warning"),
      quote("I have heard many voices. That was not one of them.", "Choir mistress, retired that same day"),
      end("Hand me the microphone", "Gently. Nobody has to get hurt."),
    ],
    [
      "How to know your friend has started a small business",
      title("They said 'hi dear'", "They have never called me dear."),
      steps("How it begins", "'Hi dear'", "'Long time'", "'I sell perfume now'", "You own nine perfumes"),
      pie("Their WhatsApp status", ["Price lists", 70], ["'Slots closing'", 25], ["Their actual life", 5]),
      number("47", "status updates before 9 in the morning", "my thumb, tapping"),
      end("Buy something from me today", "Friends pay full price."),
    ],
    [
      "The science of telling someone else's secret",
      title("I was told not to tell anybody", "You are not anybody. You are my people."),
      steps("How a secret travels", "'Don't tell anyone'", "One person", "Their cousin", "The whole of Ibadan"),
      times("The life of a secret", ["Monday", "Told in confidence"], ["Tuesday", "'You didn't hear it from me'"], ["Friday", "It comes back to me, with extra"]),
      number("11 minutes", "is how long I kept it", "a personal best"),
      end("Now tell me one of yours", "It is safe with me."),
    ],
  ],
  "Work and money": [
    [
      "Where does my salary go?",
      title("It landed on the 25th", "It was not seen on the 26th."),
      times("The life of my salary", ["09:00", "Credit alert"], ["09:04", "Rent"], ["09:06", "'Bro, are you there?'"], ["09:10", "₦412.50"]),
      pie("Where it went", ["Food delivery", 50], ["Data", 30], ["I truly do not know", 20]),
      quote("Money is not everything. In your case, it is not anything.", "My bank app"),
      end("Contribute to my account", "Think of it as research funding."),
    ],
    [
      "This meeting should have been a voice note",
      title("Thank you all for joining", "Nobody knows why we are here."),
      steps("Every meeting ever", "'Can you hear me?'", "'You're on mute'", "'Let's take it offline'", "Another meeting"),
      bars("Minutes spent", ["Waiting for one person", 20], ["Greetings", 15], ["The actual point", 1]),
      compare("What was said, what was meant", "Said: 'Let's circle back'", "Meant: 'I was not listening'"),
      end("This meeting is over", "Clap, and do not send me the minutes."),
    ],
    [
      "How to call in sick without lying too much",
      title("Cough with me", "Now lower your voice. Lower."),
      bars("Excuses that work", ["Food poisoning", 90], ["'My landlord'", 65], ["Honesty", 0]),
      times("The perfect sick day", ["07:00", "The weak voice note"], ["07:05", "Full recovery"], ["13:00", "Suya"], ["13:01", "You meet your boss there"]),
      number("9", "grandmothers I have buried since January", "human resources"),
      end("Everybody, give me your best cough", "I will choose the winner."),
    ],
    [
      "My plan to become a billionaire by Friday",
      title("Today is a good day to start", "Friday is a good day to finish."),
      steps("The plan", "Wake up early", "Drink water", "???", "One billion naira"),
      compare("My lifestyle", "Monday: danfo", "Friday: private danfo"),
      thing("🥜", "My starting capital"),
      end("Invest now", "I close my hand in ten seconds."),
    ],
    [
      "How to borrow money and still be greeted",
      title("Start with 'how is work?'", "They will know. Continue."),
      times("The message", ["10:00", "'Hello stranger'"], ["10:01", "'How is the family?'"], ["10:02", "'Quick one'"], ["10:03", "They go offline"]),
      number("'Next week'", "is the most popular day to pay back", "nobody has ever seen it"),
      bars("How fast you reply", ["Before the loan", 100], ["After the loan", 3]),
      end("Who has 20k?", "Quick one. Do not look down."),
    ],
    [
      "Why I deserve a promotion for doing nothing",
      title("I have been here since morning", "That alone is work."),
      pie("My working day", ["Walking about with paper", 55], ["Lunch", 35], ["Sighing", 10]),
      quote("I do not know what this person does, but it looks heavy.", "My manager"),
      compare("My desk", "What you see: twelve open tabs", "What they are: twelve recipes"),
      end("Promote me before I sit down", "My chair must also be promoted."),
    ],
  ],
};

export const { categories, prompts } = definePrompts(
  "sense",
  Object.fromEntries(
    Object.entries(source).map(([category, decks]) => [category, decks.map(([topic]) => topic)]),
  ),
);

const written = Object.values(source).flat();

/** The five slides for each topic, found by the topic's id. */
const slidesByTopic = new Map<string, readonly Slide[]>(
  prompts.map(({ id }, index) => {
    const [, ...slides] = written[index]!;
    return [id, slides.map((slide, position) => ({ ...slide, id: `${id}:${position + 1}` }))];
  }),
);
export const slidesFor = (topicId: string): readonly Slide[] => slidesByTopic.get(topicId) ?? [];

export const slides: readonly Slide[] = [...slidesByTopic.values()].flat();
export const getSlide = (id: string) => slides.find((slide) => slide.id === id);
