import type { Metadata, Viewport } from "next";
import { Lexend } from "next/font/google";
import { SerwistProvider } from "@serwist/turbopack/react";
import type { ReactNode } from "react";
import { Frame } from "@/components/Frame";
import { NightProvider } from "@/components/NightProvider";
import "@/styles/globals.css";

// Served from this site, so it works offline. It has the dotted letters in names like Ṣọlá.
const lexend = Lexend({ subsets: ["latin"], variable: "--font-lexend" });

export const metadata: Metadata = {
  title: { default: "Let's Play: party games for the whole room", template: "%s | Let's Play" },
  description: "Free party games with Nigerian humour. One phone or laptop, no accounts.",
};

export const viewport: Viewport = { themeColor: "#f0e9ff" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-NG" className={lexend.variable}>
      <body>
        {/* reloadOnOnline must stay off: it would refresh the page mid-game when Wi-Fi returns. */}
        <SerwistProvider
          swUrl="/serwist/sw.js"
          disable={process.env.NODE_ENV === "development"}
          reloadOnOnline={false}
          cacheOnNavigation={false}
        >
          <Frame>
            <NightProvider>{children}</NightProvider>
          </Frame>
        </SerwistProvider>
      </body>
    </html>
  );
}
