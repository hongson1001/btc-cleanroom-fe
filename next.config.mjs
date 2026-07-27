/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Build gọn cho Docker: .next/standalone tự chứa server.js + node_modules cần thiết.
  output: "standalone",
};

export default nextConfig;
