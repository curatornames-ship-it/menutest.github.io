/** @type {import('next').NextConfig} */\nconst nextConfig = {
  output: 'export',
  trailingSlash: true,
  // basePath только для продакшена (GitHub Pages)
  // Локально работаем на корневом домене
  basePath: process.env.NODE_ENV === 'production' ? '/menutest.github.io' : '',
  images: {
    unoptimized: true,
  },
}

module.exports = nextConfig
