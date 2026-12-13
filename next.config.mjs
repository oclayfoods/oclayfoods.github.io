/** @type {import('next').NextConfig} */
const nextConfig = {
  // Static export: `npm run build` writes the whole site to /out.
  // Cloudflare Pages serves /out and runs the payment API from /functions.
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
