import { TestHook } from '@/components/test-hook'
import { GAME_NAME } from '@/constants/site'
import '@fontsource/press-start-2p/latin-400.css'
import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import './globals.css'

export const metadata: Metadata = {
  title: { default: GAME_NAME, template: `%s | ${GAME_NAME}` },
  description:
    'Survive one day on a cruise ship. Drink water, wash your hands, and be back in your cabin by midnight.',
}

export const viewport: Viewport = {
  themeColor: '#1c1a33',
  viewportFit: 'cover',
}

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <html lang='en'>
      <body>
        {process.env.NEXT_PUBLIC_E2E === '1' && <TestHook />}
        {children}
      </body>
    </html>
  )
}
