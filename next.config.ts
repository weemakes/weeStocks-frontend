import type { NextConfig } from "next";

const NO_STORE_HEADERS = [
  { key: 'Cache-Control', value: 'no-store, no-cache, must-revalidate, proxy-revalidate' },
  { key: 'Pragma', value: 'no-cache' },
  { key: 'Expires', value: '0' },
];

const NO_STORE_ROUTES = [
  '/',
  '/stocks',
  '/stocks/:path*',
  '/ipo',
  '/ipo/:path*',
  '/gold',
  '/gold/:path*',
  '/silver',
  '/silver/:path*',
  '/platinum',
  '/platinum/:path*',
  '/api/((?!ipo/live-stream).*)',
];

const nextConfig: NextConfig = {
  devIndicators: false,
  poweredByHeader: false,
  experimental: {
    staleTimes: {
      dynamic: 0,
      static: 30,
    },
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        ],
      },
      ...NO_STORE_ROUTES.map((source) => ({
        source,
        headers: NO_STORE_HEADERS,
      })),
    ];
  },
  async redirects() {
    return [{
      source: '/:path*',
      has: [{ type: 'host', value: 'www.weestox.com' }],
      destination: 'https://weestox.com/:path*',
      permanent: true,
    }];
  },
};

export default nextConfig;
