import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [{
      source: "/:path*",
      has: [{ type: "host", value: "www.estoyonline.es" }],
      destination: "https://estoyonline.es/:path*",
      statusCode: 301,
    },
    { source: "/kurslar-1", destination: "/tr/courses", statusCode: 301 },
    { source: "/online-ispanyolca", destination: "/tr", statusCode: 301 },
    { source: "/fiyatlar-1", destination: "/tr/price", statusCode: 301 },
    // The historic URL contains a combining dot after the i.
    { source: "/fi%CC%87yatlar-1", destination: "/tr/price", statusCode: 301 },
    ];
  },
  // Send complete metadata in <head> for every visitor and crawler, including
  // AI readers that do not execute JavaScript or process streamed metadata.
  htmlLimitedBots: /.*/,
  /* config options here */
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        port: "",
        pathname: "/**"
      },
    ],
  },
};

export default nextConfig;
