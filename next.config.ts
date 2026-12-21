import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Allow the dev server to be opened through a temporary Cloudflare quick tunnel (phone testing outside home Wi-Fi).
  allowedDevOrigins: ["*.trycloudflare.com"],
};

export default nextConfig;
