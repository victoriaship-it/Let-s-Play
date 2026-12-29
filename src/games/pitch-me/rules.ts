import type { Award } from "@/core/scoring/scoring";

export type Sale = "secret" | "charm" | "none";

/** The room decides, because a buyer who wants to win would always say no. */
export const SALES: Record<Sale, { choice: string; points: number; reason: string }> = {
  secret: { choice: "Yes, they found the reason", points: 3, reason: "Found the buyer's secret" },
  charm: { choice: "No, but we would still buy it", points: 2, reason: "Sold by pure charm" },
  none: { choice: "No, carry your market and go", points: 0, reason: "" },
};

export const scorePitch = (sellerId: string, sale: Sale): Award[] =>
  SALES[sale].points === 0
    ? []
    : [{ playerId: sellerId, points: SALES[sale].points, reason: SALES[sale].reason }];
