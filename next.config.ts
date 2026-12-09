import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false, // sem o selo "N" do Next no canto da tela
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
