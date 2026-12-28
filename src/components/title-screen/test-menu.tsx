'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ReplaceVoyage } from './replace-voyage'
import { VoyageButton } from './voyage-button'
import { formatClock } from '@/core'
import { resumeVoyage, savedVoyage, startTestVoyage } from '@/game/voyage'

/** The way aboard a random ship, or aboard the one from a link. */
export function TestMenu({ ship }: Readonly<{ ship?: string }>) {
  const [saved, setSaved] = useState(() => savedVoyage(true)?.state)
  const [asking, setAsking] = useState<{ ship?: string }>()
  const pick = (choice: { ship?: string }) =>
    saved ? setAsking(choice) : startTestVoyage(choice.ship)
  const resume = () => {
    // It may have ended in another tab.
    if (!resumeVoyage(true)) setSaved(undefined)
  }
  return (
    <>
      <div className='flex flex-col gap-2.5'>
        {saved && (
          <VoyageButton title='Resume' className='btn-coral' onClick={resume}>
            Ship {saved.seed}, {formatClock(saved.clock)}
          </VoyageButton>
        )}
        {ship && (
          <VoyageButton title={`Ship ${ship}`} onClick={() => pick({ ship })}>
            The one from your link
          </VoyageButton>
        )}
        <VoyageButton title='Random ship' onClick={() => pick({})}>
          Nobody has sailed on it yet
        </VoyageButton>
      </div>
      <section className='sheet mt-4 p-3 sm:p-4'>
        <h2 className='heading text-xs text-maroon'>Beta test</h2>
        <p className='mt-2'>
          A random ship just for you, and a different one each time. Nothing
          here is ranked or sent, and your real voyage stays where you left it.
        </p>
        <p className='mt-2'>
          Something looks wrong? Tell us the ship&apos;s code. It&apos;s in the
          menu and on the final bill.
        </p>
      </section>
      <nav aria-label='Site' className='mt-3 flex justify-center bg-ink px-2'>
        <Link
          href='/'
          className='pixel-label px-2 py-3.5 text-paper hover:text-sun'
        >
          To the real game
        </Link>
      </nav>
      {saved && asking && (
        <ReplaceVoyage
          shipName={saved.ship.name}
          onStart={() => startTestVoyage(asking.ship)}
          onClose={() => setAsking(undefined)}
        />
      )}
    </>
  )
}
