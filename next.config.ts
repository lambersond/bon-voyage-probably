import type { NextConfig } from 'next'

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Content-Security-Policy', value: "frame-ancestors 'none'" },
]

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // PGlite loads its WebAssembly files relative to its own package folder.
  serverExternalPackages: ['@electric-sql/pglite'],
  headers: () => [{ source: '/:path*', headers: securityHeaders }],
}

export default nextConfig
