/** @type {import('next').NextConfig} */
module.exports = {
  reactStrictMode: true,
  devIndicators: false,
  poweredByHeader: false,
  images: { unoptimized: true },
  experimental: { proxyClientMaxBodySize: '32mb' },
  async redirects() {
    return [
      ['/products', '/collection'],
      ['/products/:path*', '/collection'],
      ['/about', '/#company'],
      ['/contact', '/#contact'],
      ['/opening', '/'],
      ['/admin/index.html', '/admin'],
    ].map(([source, destination]) => ({ source, destination, permanent: !source.startsWith('/admin') }))
  },
  async headers() {
    return [
      {
        source: '/brand/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Robots-Tag', value: 'noindex' },
        ],
      },
    ]
  },
}
