/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  trailingSlash: true,
  // Для GitHub Pages project repository menutest.github.io
  // на аккаунте curatornames-ship-it нужен basePath
  basePath: '/menutest.github.io',
  images: {
    unoptimized: true,
  },
}

module.exports = nextConfig