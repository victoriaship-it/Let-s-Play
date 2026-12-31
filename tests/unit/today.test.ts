import { describe, expect, it } from "vitest";
import { getToday } from "@/app/today";
import { forYou } from "@/boards/board";
import { seatNames } from "@/boards/Setup";

const at = (text: string) => getToday(new Date(text), 0.9);

describe("the living room", () => {
  it("is dark from 7 in the evening until 6 in the morning", () => {
    expect(at("2026-07-04T18:59:00").night).toBe(false);
    expect(at("2026-07-04T19:00:00").night).toBe(true);
    expect(at("2026-07-04T05:59:00").night).toBe(true);
    expect(at("2026-07-04T06:00:00").night).toBe(false);
  });

  it("is dressed for the holidays", () => {
    expect(at("2026-12-25T12:00:00").holiday).toBe("christmas");
    expect(at("2026-12-31T12:00:00")).toMatchObject({ holiday: "new-year", year: 2027 });
    expect(at("2027-01-02T12:00:00")).toMatchObject({ holiday: "new-year", year: 2027 });
    expect(at("2027-01-03T12:00:00").holiday).toBeNull();
    expect(at("2026-10-01T12:00:00").holiday).toBe("independence");
  });
});

describe("names at the table", () => {
  it("fills blanks and tells two people with one name apart", () => {
    expect(seatNames(["", "  Ada ", "ada", "Ada 2"])).toEqual([
      "Player 1",
      "Ada",
      "ada 2",
      "Ada 2 2",
    ]);
  });
});

describe("sentences about You", () => {
  it.each([
    ["You is on 23.", "You are on 23."],
    ["Suspension! You misses a turn.", "Suspension! You miss a turn."],
    ["Kemi sent You back to the start!", "Kemi sent you back to the start!"],
    ["Ada is on 23.", "Ada is on 23."],
  ])("%s", (before, after) => expect(forYou(before)).toBe(after));
});
