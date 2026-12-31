import type { Metadata } from "next";
import { Article } from "@/components/Article";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return (
    <Article
      title="Privacy Policy"
      intro="Your names, scores and topics stay on your device. We never see them. Last updated 29 December 2026."
      sections={[
        [
          "What is saved",
          "Your browser saves the players' names, the scores, the topics you add and the game you are playing. It does this so that a refresh or a flat battery does not ruin the night. None of it is sent to us.",
        ],
        [
          "What we don't do",
          "There are no accounts, no adverts and no tracking cookies. We don't count what you play or who you play with.",
        ],
        [
          "What our host can see",
          "The website runs on Vercel. Like any web host, Vercel receives technical details when you open a page, such as your IP address and the type of browser you use. It needs these to send you the page and keep the site safe.",
        ],
        [
          "How to delete everything",
          "On the Scores page, start a new night and choose to clear the scores and names. Topics you added stay until you remove them in each game. The site also remembers which topics and slides you have seen, so you get new ones next time. To remove everything at once, clear this website's data in your browser settings.",
        ],
        [
          "Shared devices",
          "Anybody who uses the same browser after you can see the names, scores and topics from your night. Clear them if the phone or laptop is not yours.",
        ],
      ]}
    />
  );
}
