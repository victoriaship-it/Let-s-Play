"use client";

import { Button } from "@/components/Button";
import { Screen } from "@/components/Screen";
import { Timer } from "@/components/Timer";
import { Big } from "../turns/Big";
import { PassTo } from "../turns/PassTo";
import { playerAfter } from "../turns/rules";
import { TurnGame, type TurnGameConfig, type TurnProps } from "../turns/TurnGame";
import { categories, prompts, reasons } from "./content";
import { SALES, scorePitch, type Sale } from "./rules";

type Card = { product: string; buyerId: string; reason: string; sale: Sale | null };

function Turn({ phase, card, playerId, nameOf, talkMs, go, finish }: TurnProps<Card>) {
  const seller = nameOf(playerId);
  const buyer = nameOf(card.buyerId);

  if (phase === "buyer") {
    return (
      <PassTo
        name={buyer}
        hint={`You are the buyer. ${seller} will sell you something.`}
        onDone={() => go("product")}
      >
        <div className="grid gap-3">
          <p className="text-lg font-bold">You will only buy if</p>
          <p className="text-balance break-words">{card.reason}</p>
          <p className="text-lg font-bold">Don&apos;t tell anybody. Keep a straight face.</p>
        </div>
      </PassTo>
    );
  }
  if (phase === "product") {
    return (
      <Screen title={`${seller}, sell this`}>
        <Big testId="product">{card.product}</Big>
        <p className="text-xl">
          {buyer} has a secret reason to say yes. Find it before the time finishes. {buyer} may ask
          you anything.
        </p>
        <Button className="min-h-16 text-xl" onClick={() => go("pitch")}>
          Start selling
        </Button>
      </Screen>
    );
  }
  if (phase === "pitch") {
    return (
      <Screen title={`${seller} is selling`}>
        <Timer label={`Convince ${buyer}`} durationMs={talkMs} autoStart />
        <Big>{card.product}</Big>
        <Button className="min-h-16 text-xl" onClick={() => go("decide")}>
          The pitch is over
        </Button>
      </Screen>
    );
  }
  if (phase === "decide") {
    return (
      <Screen title={`${buyer}, are you buying?`}>
        <Big>{card.product}</Big>
        <p className="text-xl">Be honest. We will all see your secret reason next.</p>
        {(["secret", "charm", "none"] as const).map((sale) => (
          <Button
            key={sale}
            variant={sale === "none" ? "secondary" : "primary"}
            className="min-h-16 text-xl"
            onClick={() => finish(scorePitch(playerId, sale), { ...card, sale })}
          >
            {SALES[sale].choice}
          </Button>
        ))}
      </Screen>
    );
  }
  return (
    <Screen title={card.sale === "none" ? "No sale" : "Sold!"}>
      <p className="text-xl font-bold">{buyer} was only going to buy if</p>
      <Big testId="reason">{card.reason}</Big>
    </Screen>
  );
}

const config: TurnGameConfig<Card> = {
  id: "pitch-me",
  name: "Pitch Me If You Can",
  prompts,
  categories,
  noun: ["product", "products"],
  whoLegend: "Who is selling?",
  customExample: "Tunde's car, which starts when it feels like it",
  talkLegend: "Time to sell",
  talkSeconds: [45, 60, 90],
  defaultSeconds: 60,
  firstPhase: "buyer",
  skipPhases: ["product"],
  deal: (draw, main, playerId, playerIds) => ({
    product: main().text,
    buyerId: playerAfter(playerIds, playerId),
    reason: draw(reasons).text,
    sale: null,
  }),
  Turn,
};

export const PlayScreen = () => <TurnGame config={config} />;
