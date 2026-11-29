import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The local preview is opened through 127.0.0.1 in Codex/browser tools.
  // Allow that origin so the development client and HMR can hydrate normally.
  allowedDevOrigins: ['127.0.0.1'],
};

export default nextConfig;
