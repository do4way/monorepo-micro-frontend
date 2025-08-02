/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ['@monorepo/shared'],
  async rewrites() {
    return [
      {
        source: '/app1',
        destination: 'http://localhost:5173/app1/',
      },
      {
        source: '/app1/:path*',
        destination: 'http://localhost:5173/app1/:path*',
      },
    ];
  },
};

export default nextConfig;