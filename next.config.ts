import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  /**
   * TypeScript
   * Prevents prod build from failing on TS errors
   * (you already had this)
   */
  typescript: {
    ignoreBuildErrors: true,
  },

  /**
   * ESLint
   * NOTE: Deprecated in Next 16 but still allowed.
   * Safe to keep for now. Can migrate later.
   */
  eslint: {
    ignoreDuringBuilds: true,
  },

  /**
   * Next Image remote sources
   */
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
        pathname: '/**',
      },
    ],
  },

  /**
   * Turbopack
   * REQUIRED in Next 16 when webpack config exists
   * Empty object explicitly enables it
   */
  turbopack: {},

  /**
   * Webpack fallback config
   * Prevents client-side bundling of Node core modules
   */
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.fallback = {
        fs: false,
        path: false,
        os: false,
        crypto: false,
        stream: false,
        buffer: false,
      }
    }
    return config
  },
}

export default nextConfig

