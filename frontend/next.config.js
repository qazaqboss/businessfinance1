/** @type {import('next').NextConfig} */
const nextConfig = {
  // Increase static page generation timeout for slower build environments
  staticPageGenerationTimeout: 120,
  // Optimize font loading
  optimizeFonts: false,
}
module.exports = nextConfig
