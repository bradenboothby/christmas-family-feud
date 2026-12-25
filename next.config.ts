import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Lets phones, tablets and TVs on your home network load the dev server by IP
  // (e.g. http://192.168.0.212:3000/tv) or by Mac name (e.g. my-mac.local).
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*", "172.*.*.*", "*.local"],
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
