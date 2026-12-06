import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Project images pasted from the felipecantujr.com Sanity library (New Meridian).
    remotePatterns: [{ protocol: "https", hostname: "cdn.sanity.io" }],
  },
};

export default nextConfig;
