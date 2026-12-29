import type { Metadata } from "next";
import { Article } from "@/components/Article";

export const metadata: Metadata = { title: "Terms & Conditions" };

export default function TermsPage() {
  return (
    <Article
      title="Terms & Conditions"
      intro="Let's Play is free to use. By playing, you agree to these few things. Last updated 29 December 2026."
      sections={[
        [
          "Play kindly",
          "The jokes are for laughing with people, not at them. Skip anything that makes somebody in the room uncomfortable.",
        ],
        [
          "What you add is yours",
          "You are responsible for the names and topics you type in. They stay on your device, and we don't check them.",
        ],
        [
          "Everything here is made up",
          "The facts, charts, experts and products in the games are jokes. Please don't use them for homework, medicine or money.",
        ],
        [
          "Look after yourselves",
          "Some games involve standing, acting and moving about. Make some space first, and take care around furniture, stairs and drinks.",
        ],
        [
          "No promises",
          "We try to keep the website working, but we can't promise that it will always be available or free of mistakes. Games may change or be removed.",
        ],
      ]}
    />
  );
}
