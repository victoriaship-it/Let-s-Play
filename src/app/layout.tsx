import type { Metadata, Viewport } from "next";
import { Danfo, Grandstander, Lexend } from "next/font/google";
import { SerwistProvider } from "@serwist/turbopack/react";
import type { ReactNode } from "react";
import { Frame } from "@/components/Frame";
import { NightProvider } from "@/components/NightProvider";
import { SaveOffline } from "@/components/SavedOffline";
import "@/styles/globals.css";

// All served from this site, so they work offline. Grandstander (headings) and Lexend (text) were
// chosen because they have the dotted letters in names like Ṣọlá. Danfo is only for the logo.
const danfo = Danfo({ subsets: ["latin"], variable: "--font-danfo" });
const grandstander = Grandstander({
  subsets: ["latin"],
  variable: "--font-grandstander",
});
const lexend = Lexend({ subsets: ["latin"], variable: "--font-lexend" });

export const metadata: Metadata = {
  title: {
    default: "Let's Play: party games for the whole room",
    template: "%s | Let's Play",
  },
  description: "Free party games with Nigerian humour. One phone or laptop, no accounts.",
  // The picture for shared links is opengraph-image.png, next to this file.
  openGraph: { type: "website", siteName: "Let's Play", locale: "en_NG" },
};

export const viewport: Viewport = { themeColor: "#f0e9ff" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // data-scroll-behavior stops the smooth scrolling while a new page opens. Without it, opening the
    // start page slid all the way down to the footer.
    <html
      lang="en-NG"
      data-scroll-behavior="smooth"
      className={`${danfo.variable} ${grandstander.variable} ${lexend.variable}`}
    >
      <body>
        {/* reloadOnOnline must stay off: it would refresh the page mid-game when Wi-Fi returns. */}
        <SerwistProvider
          swUrl="/serwist/sw.js"
          disable={process.env.NODE_ENV === "development"}
          reloadOnOnline={false}
          cacheOnNavigation={false}
        >
          <SaveOffline />
          <Frame>
            <NightProvider>{children}</NightProvider>
          </Frame>
        </SerwistProvider>
      </body>
    </html>
  );
}
