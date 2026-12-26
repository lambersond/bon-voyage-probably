import { shipFrom } from './utils'
import { PlayScreen } from '@/components/play/play-screen'
import { TestMenu, TitleScreen } from '@/components/title-screen'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Beta test',
  robots: { index: false },
}

/** A random ship for each person and each voyage, or `?ship=` for a certain one. */
export default async function BetaTestPage({
  searchParams,
}: Readonly<{ searchParams: Promise<{ ship?: string | string[] }> }>) {
  const { ship } = await searchParams
  return (
    <PlayScreen isTest>
      <TitleScreen>
        <TestMenu ship={shipFrom(ship)} />
      </TitleScreen>
    </PlayScreen>
  )
}
