import type { NextConfig } from "next";
import { SECURITY_HEADERS } from "#lib/securityHeaders.ts";

const ALL_PATHS = "/:path*";

const nextConfig: NextConfig = {
  async headers() {
    return [{ source: ALL_PATHS, headers: SECURITY_HEADERS }];
  },
};

export default nextConfig;
