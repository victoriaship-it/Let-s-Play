import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { SerwistProvider } from "@serwist/turbopack/react";
import type { ReactNode } from "react";
import { NightProvider } from "@/components/NightProvider";
import "@/styles/globals.css";

export const metadata: Metadata = {
  title: { default: "Let's Play: party games for the whole room", template: "%s | Let's Play" },
  description: "Free party games with Nigerian humour. One phone or laptop, no accounts.",
};

export const viewport: Viewport = { themeColor: "#fff8ec" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-NG">
      <body>
        {/* reloadOnOnline must stay off: it would refresh the page mid-game when Wi-Fi returns. */}
        <SerwistProvider
          swUrl="/serwist/sw.js"
          disable={process.env.NODE_ENV === "development"}
          reloadOnOnline={false}
          cacheOnNavigation={false}
        >
          <header className="mx-auto flex max-w-4xl items-center justify-between px-4 pt-4 font-bold">
            <Link href="/" className="inline-flex min-h-11 items-center">
              Let&apos;s Play
            </Link>
            <nav aria-label="Main" className="flex gap-4">
              {[
                ["/players", "Players"],
                ["/games", "Games"],
                ["/leaderboard", "Scores"],
              ].map(([href, label]) => (
                <Link key={href} href={href!} className="inline-flex min-h-11 items-center underline">
                  {label}
                </Link>
              ))}
            </nav>
          </header>
          <NightProvider>{children}</NightProvider>
        </SerwistProvider>
      </body>
    </html>
  );
}
