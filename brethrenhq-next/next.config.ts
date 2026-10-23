import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
      },
      {
        protocol: 'https',
        hostname: 'avatars.githubusercontent.com',
      },
      {
        protocol: 'https',
        hostname: 'lh3.googleusercontent.com',
      },
      {
        protocol: 'https',
        hostname: '*.figma.com',
      },
      {
        protocol: 'https',
        hostname: 'api.microlink.io',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
    ],
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=(), browsing-topics=()',
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=31536000; includeSubDomains; preload',
          },
        ],
      },
    ];
  },
  async redirects() {
    return [
      {
        source: '/api/profiles',
        destination: '/brothers',
        permanent: true,
      },
      {
        source: '/api/profiles/:slug',
        destination: '/profile/:slug',
        permanent: true,
      },
      {
        source: '/api/projects',
        destination: '/projects',
        permanent: true,
      },
      {
        source: '/api/projects/:id',
        destination: '/project/:id',
        permanent: true,
      },
      {
        source: '/accounts/:path*',
        destination: '/login',
        permanent: true,
      },
      {
        source: '/oauth/callback',
        destination: '/login',
        permanent: true,
      },
      {
        source: '/api/auth/login',
        destination: '/login',
        permanent: true,
      },
      {
        source: '/members',
        destination: '/brothers',
        permanent: true,
      },
      {
        source: '/members/:slug',
        destination: '/profile/:slug',
        permanent: true,
      },
      {
        source: '/directory',
        destination: '/brothers',
        permanent: true,
      },
      {
        source: '/showcase',
        destination: '/projects',
        permanent: true,
      },
      {
        source: '/feed',
        destination: '/projects',
        permanent: true,
      },
      {
        source: '/home',
        destination: '/',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
