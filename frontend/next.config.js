/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Standalone output for Docker
  output: process.env.DOCKER_BUILD === "true" ? "standalone" : undefined,

  // Optimize images
  images: {
    domains: ["localhost", "api.cyberguardian.ai"],
    formats: ["image/avif", "image/webp"],
  },

  // SWC minification is ON by default in Next.js 15
  // Compression is handled by the server (Vercel/Node)

  // Reduce bundle size by aliasing heavy packages when unused
  webpack: (config, { isServer }) => {
    if (!isServer) {
      // Tree-shake lodash if accidentally imported
      config.resolve.alias = {
        ...config.resolve.alias,
      };
    }
    return config;
  },

  // Proxy API calls to backend
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"}/:path*`,
      },
    ];
  },

  // Security headers
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-XSS-Protection", value: "1; mode=block" },
        ],
      },
    ];
  },
};

module.exports = nextConfig;
