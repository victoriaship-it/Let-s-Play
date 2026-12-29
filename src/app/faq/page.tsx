import type { Metadata } from "next";
import { Article } from "@/components/Article";

export const metadata: Metadata = { title: "FAQ" };

export default function FaqPage() {
  return (
    <Article
      title="FAQ"
      intro="The questions somebody always asks before the first game."
      sections={[
        [
          "Does everybody need a phone?",
          "No. The whole room plays on one phone or laptop. When a game has a secret, you pass the device round.",
        ],
        [
          "How many people can play?",
          "Up to 20. Most games need at least 3 people, and Charades needs 4.",
        ],
        [
          "Does it cost anything?",
          "No. It's free, and there is nothing to download and nobody to sign up.",
        ],
        [
          "What if the network goes?",
          "Open the website once with a connection and give it a moment. After that, the games work without internet in the same browser.",
        ],
        [
          "What if somebody refreshes the page?",
          "Nothing is lost. The names, the scores and the game you were playing come back, and secrets stay hidden.",
        ],
        [
          "Can we add our own topics?",
          "Yes. Look for the box to add your own before you start a game. Not every game has one.",
        ],
        [
          "Can we avoid touchy subjects?",
          "Yes. Where a game has topics about religion or politics, you can turn them off before you start. You can also skip a turn's topic.",
        ],
      ]}
    />
  );
}
