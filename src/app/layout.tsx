import type { Metadata, Viewport } from "next";
import { Danfo, Familjen_Grotesk } from "next/font/google";
import { SerwistProvider } from "@serwist/turbopack/react";
import type { ReactNode } from "react";
import { Frame } from "@/components/Frame";
import { NightProvider } from "@/components/NightProvider";
import "@/styles/globals.css";

// Danfo is drawn from the lettering on Lagos buses. Both fonts have the dotted letters in names
// like Ṣọlá and Ọmọ́táyọ̀. They are served from this site, so they work offline.
const danfo = Danfo({ subsets: ["latin"], variable: "--font-danfo" });
const familjen = Familjen_Grotesk({ subsets: ["latin"], variable: "--font-familjen" });

export const metadata: Metadata = {
  title: { default: "Let's Play: party games for the whole room", template: "%s | Let's Play" },
  description: "Free party games with Nigerian humour. One phone or laptop, no accounts.",
};

export const viewport: Viewport = { themeColor: "#e8a3c0" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-NG" className={`${danfo.variable} ${familjen.variable}`}>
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
