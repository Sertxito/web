import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  devIndicators: false,
  async redirects() {
    return [{ source: "/publicaciones/:path*", destination: "/articulos/:path*", permanent: true }];
  },
};

export default nextConfig;
