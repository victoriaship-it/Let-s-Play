import type { Award } from "@/core/scoring/scoring";

export type Sale = "secret" | "charm" | "none";

/** Finding the secret reason is worth the most. */
export const SALES: Record<Sale, { choice: string; points: number; reason: string }> = {
  secret: { choice: "Yes, they found my reason", points: 3, reason: "Found the buyer's secret" },
  charm: { choice: "Yes, they convinced me anyway", points: 2, reason: "Sold by pure charm" },
  none: { choice: "No, carry your market and go", points: 0, reason: "" },
};

export const scorePitch = (sellerId: string, sale: Sale): Award[] =>
  SALES[sale].points === 0
    ? []
    : [{ playerId: sellerId, points: SALES[sale].points, reason: SALES[sale].reason }];
