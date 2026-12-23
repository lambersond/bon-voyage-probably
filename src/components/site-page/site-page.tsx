import Link from 'next/link'
import { GAME_NAME, SITE_LINKS } from '@/constants/site'
import type { ReactNode } from 'react'

const LINKS = [{ href: '/play', label: 'Play' }, ...SITE_LINKS]

/** Frame for every page except the title and the game itself. */
export function SitePage({
  title,
  intro,
  children,
}: Readonly<{
  title: string
  intro?: ReactNode
  children: ReactNode
}>) {
  return (
    <div className='sea min-h-dvh pb-16'>
      <header className='bg-ink text-paper'>
        <div
          className='mx-auto flex max-w-4xl flex-wrap items-center
          justify-between gap-x-6 gap-y-1 px-4 py-3'
        >
          <Link
            href='/'
            className='heading py-2 text-xs text-sun hover:text-paper'
          >
            {GAME_NAME}
          </Link>
          <nav
            aria-label='Site'
            className='-mx-2 flex flex-wrap max-sm:-mx-1.5'
          >
            {LINKS.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className='pixel-label px-2 py-3 max-sm:px-1.5 hover:text-sun'
              >
                {label}
              </Link>
            ))}
          </nav>
        </div>
        <div className='h-2 bg-coral' />
        <div className='h-1 bg-sun' />
      </header>
      <main className='mx-auto max-w-4xl px-3 pt-8 sm:px-4 sm:pt-12'>
        <div className='sheet px-4 py-6 sm:px-8 sm:py-8'>
          <h1 className='heading text-lg wrap-anywhere text-maroon sm:text-2xl'>
            {title}
          </h1>
          {intro && <div className='mt-3 max-w-prose'>{intro}</div>}
          <div className='mt-6'>{children}</div>
        </div>
      </main>
    </div>
  )
}
