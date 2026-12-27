import { useState } from 'react'
import clsx from 'clsx'
import { depthOf, type Deck } from '@/core'

/** Says which deck this is, to everyone who comes off the stairs. */
export function DeckSign({ deck }: Readonly<{ deck: Deck }>) {
  const { number, name } = deck
  // The deck whose sign has gone by, until the player leaves it.
  const [passed, setPassed] = useState<number>()
  if (passed !== undefined && passed !== number) setPassed(undefined)
  const isRestricted = depthOf(deck) > 0
  return (
    // Always there, because screen readers only notice what changes in it.
    <div aria-live='polite' className='mb-1.5 max-w-full'>
      {passed !== number && (
        <p
          // A new one for each deck, so that it shows up again.
          key={number}
          className={clsx(
            'pass-by font-pixel flex flex-col gap-1.5 px-2.5 pt-2.5 pb-1.5 text-center text-[0.625rem] leading-none text-white roomy:text-sm',
            isRestricted ? 'bg-coral' : 'bg-ink/90',
          )}
          onAnimationEnd={() => setPassed(number)}
        >
          <span>
            <span className={isRestricted ? '' : 'text-sun'}>
              Deck {number}:
            </span>{' '}
            {name}
          </span>
          {isRestricted && <span>Restricted area</span>}
        </p>
      )}
    </div>
  )
}
