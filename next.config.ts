import type { NextConfig } from "next";

const nextConfig = {
  serverActions: {
    bodySizeLimit: "50mb",
  },
} satisfies NextConfig;

export default nextConfig;
