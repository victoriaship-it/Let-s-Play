import { withSerwist } from "@serwist/turbopack";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Games used to have a page of rules first. The rules now sit beside the game.
  redirects: async () => [
    { source: "/games/:gameId", destination: "/games/:gameId/play", permanent: false },
  ],
};

export default withSerwist(nextConfig);
