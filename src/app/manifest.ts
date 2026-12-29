import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Let's Play",
    short_name: "Let's Play",
    description: "Party games for the whole room.",
    start_url: "/",
    display: "standalone",
    background_color: "#f0e9ff",
    theme_color: "#f0e9ff",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
