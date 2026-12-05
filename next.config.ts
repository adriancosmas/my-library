import type { NextConfig } from "next";
import { withRedact } from '@tanstack/redact/next'

const nextConfig: NextConfig = {
   images: {
    domains: ['favicon.is'],
  },
  async redirects() {
    return [{ source: '/tools/:slug', destination: '/:slug', permanent: true }]
  },
};

export default withRedact({nextConfig});
