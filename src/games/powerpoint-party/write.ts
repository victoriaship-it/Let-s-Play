import type { SlideContent } from "./slides";

/* Short ways to write slides, so a list of them can be read like a script. */
export const title = (title: string, body: string): SlideContent => ({ type: "dramatic-title", title, body });
export const news = (title: string, body: string): SlideContent => ({ type: "breaking-news", title, body });
export const end = (title: string, body: string): SlideContent => ({ type: "closing-demand", title, body });
export const agree = (title: string, ...terms: string[]): SlideContent => ({ type: "agreement", title, terms });
export const bars = (title: string, ...data: [string, number][]): SlideContent => ({ type: "fake-chart", chart: "bar", title, data });
/** The numbers must add up to 100. */
export const pie = (title: string, ...data: [string, number][]): SlideContent => ({ type: "fake-chart", chart: "pie", title, data });
export const steps = (title: string, ...steps: string[]): SlideContent => ({ type: "suspicious-diagram", title, steps });
export const number = (figure: string, title: string, source: string): SlideContent => ({ type: "made-up-statistic", figure, title, source: `Source: ${source}` });
export const quote = (title: string, expert: string): SlideContent => ({ type: "expert-advice", title, expert });
export const times = (title: string, ...events: [string, string][]): SlideContent => ({ type: "timeline", title, events });
export const thing = (object: string, title: string): SlideContent => ({ type: "unexpected-object", object, title });
export const photo = (photo: string, title: string): SlideContent => ({ type: "photo", photo, title });
export const chat = (title: string, ...messages: [string, string][]): SlideContent => ({ type: "chat", title, messages });
export const review = (title: string, stars: number, body: string): SlideContent => ({ type: "review", title, stars, body });
/** Write both sides as "Label: text". */
export const compare = (title: string, before: string, after: string): SlideContent => {
  const [left, right] = [before, after].map((side) => {
    const [label, text] = side.split(/: (.*)/) as [string, string];
    return [label, text[0]!.toUpperCase() + text.slice(1)] as const;
  }) as [readonly [string, string], readonly [string, string]];
  return { type: "before-and-after", title, before: left[1], after: right[1], labels: [left[0], right[0]] };
};
