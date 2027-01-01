"use client";

import { Button } from "@/components/Button";
import { Actions, Screen } from "@/components/Screen";
import { Reaction } from "@/components/Reaction";
import { Timer } from "@/components/Timer";
import { Big } from "@/components/Big";
import { PassTo } from "../turns/PassTo";
import { playerAfter } from "../turns/rules";
import { TurnGame, type TurnGameConfig, type TurnProps } from "../turns/TurnGame";
import { categories, prompts, reasons } from "./content";
import { ProductPhoto } from "./ProductPhoto";
import { SALES, scorePitch, type Sale } from "./rules";

type Card = { product: string; buyerId: string; reason: string; sale: Sale | null };

/** The product and its picture. Large when it is first shown, smaller next to a timer or buttons. */
function Product({ name, large = false }: { name: string; large?: boolean }) {
  return (
    <div
      className={`flex items-center gap-4 rounded-3xl bg-accent p-4 sm:gap-8 sm:p-6 ${large ? "max-sm:flex-col max-sm:items-start" : ""}`}
    >
      <ProductPhoto
        product={name}
        className={large ? "w-full shrink-0 sm:w-[48%]" : "w-28 shrink-0 sm:w-52"}
      />
      <p
        data-testid="product"
        className={`min-w-0 font-display leading-tight text-balance wrap-anywhere ${large ? "text-[clamp(1.5rem,2.8vw,2.5rem)]" : "text-[clamp(1.125rem,2.2vw,2rem)]"}`}
      >
        {name}
      </p>
    </div>
  );
}

function Turn({ phase, card, playerId, nameOf, talkMs, timerKey, go, finish }: TurnProps<Card>) {
  const seller = nameOf(playerId);
  const buyer = nameOf(card.buyerId);

  if (phase === "buyer") {
    return (
      <PassTo
        playerId={card.buyerId}
        name={buyer}
        hint={`You are the buyer. ${seller} will sell you something.`}
        done="Hide it and show everybody the product"
        onDone={() => go("product")}
      >
        <div className="grid gap-3">
          <p className="text-lg font-bold">You will only buy if</p>
          <p className="text-balance wrap-anywhere">{card.reason}</p>
          <p className="text-lg font-bold">Don&apos;t tell anybody. Keep a straight face.</p>
        </div>
      </PassTo>
    );
  }
  if (phase === "product") {
    return (
      <Screen title={`${seller}, sell this`}>
        <Product name={card.product} large />
        <p className="text-lg">
          {buyer} has a secret reason to say yes. Find it before the time finishes. {buyer} may ask
          you anything.
        </p>
        <Actions>
          <Button onClick={() => go("pitch")}>Start selling</Button>
        </Actions>
      </Screen>
    );
  }
  if (phase === "pitch") {
    return (
      <Screen title={`${seller} is selling`}>
        <Timer
          playerId={playerId}
          label={`Convince ${buyer}`}
          durationMs={talkMs}
          autoStart
          saveAs={timerKey}
        />
        <Product name={card.product} />
        <Actions>
          <Button onClick={() => go("decide")}>The pitch is over</Button>
        </Actions>
      </Screen>
    );
  }
  if (phase === "decide") {
    return (
      <Screen title={`Did ${seller} find the secret?`}>
        <p className="font-bold">{buyer} was only going to buy if</p>
        <Big testId="reason">{card.reason}</Big>
        <p className="text-lg">
          Everybody except {seller}, raise your hand. The answer with the most hands wins.
        </p>
        {(["secret", "charm", "none"] as const).map((sale) => (
          <Button
            key={sale}
            variant={sale === "none" ? "secondary" : "primary"}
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
      <Reaction playerIds={[playerId]} happy={card.sale !== "none"} />
      <p className="font-bold">{buyer} was only going to buy if</p>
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
  decidePhase: "decide",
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
