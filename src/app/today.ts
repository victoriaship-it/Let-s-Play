import { useSyncExternalStore } from "react";

export type Holiday = "christmas" | "new-year" | "independence";
export type Today = { night: boolean; holiday: Holiday | null; rain: boolean; year: number };

/** What the living room looks like at this moment, by the clock of the device. */
export function getToday(now: Date, chance: number): Today {
  const hour = now.getHours();
  const month = now.getMonth() + 1;
  const day = now.getDate();
  const newYear = (month === 12 && day === 31) || (month === 1 && day <= 2);
  return {
    night: hour >= 19 || hour < 6,
    holiday: newYear
      ? "new-year"
      : month === 12 && day >= 15
        ? "christmas"
        : month === 10 && day === 1
          ? "independence"
          : null,
    rain: chance < 0.25,
    // On the last day of the year, the balloons already say the new one.
    year: now.getFullYear() + (month === 12 ? 1 : 0),
  };
}

const ORDINARY: Today = { night: false, holiday: null, rain: false, year: 2027 };
let today: Today | null = null;

/** Worked out once per visit, after the first render, because the server has a different clock. */
export const useToday = () =>
  useSyncExternalStore(
    () => () => {},
    () => (today ??= getToday(new Date(), Math.random())),
    () => ORDINARY,
  );
