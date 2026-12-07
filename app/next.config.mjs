/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // 'standalone' is for the Docker/DigitalOcean image only; Vercel builds its own output.
  ...(process.env.VERCEL ? {} : { output: 'standalone' }),
  transpilePackages: ['@candexa/api-client'],
};
export default nextConfig;
