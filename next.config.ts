import type { NextConfig } from "next";

// Starter Takar: cacheComponents dan partialPrefetching sengaja dimatikan
// supaya pola Supabase di Camp 2 (membaca cookies di server) tidak perlu
// dibungkus Suspense. Jangan diaktifkan selama kelas.
const nextConfig: NextConfig = {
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
