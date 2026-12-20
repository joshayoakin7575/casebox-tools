import type { NextConfig } from "next";
const nextConfig: NextConfig = { output: "standalone", async rewrites() { const backend = process.env.BACKEND_API_URL; return backend ? [{ source: "/api/backend/:path*", destination: `${backend}/api/:path*` }] : []; } };
export default nextConfig;
