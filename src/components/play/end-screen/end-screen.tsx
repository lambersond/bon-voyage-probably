'use client'

import { FinalBill } from './final-bill'
import { Standing } from './standing'
import { AchievementBadge } from '@/components/achievement-badge'
import { ACHIEVEMENTS, type RunResult } from '@/core'
import type { GameSession } from '@/game/session'
import type { Delivery } from '@/game/voyage'

/** The final bill, new badges, and the way back aboard. */
export function EndScreen({
  session,
  result,
  delivery,
  onAgain,
  onSame,
  onTitle,
}: Readonly<{
  session: GameSession
  result: RunResult
  delivery: Delivery
  onAgain: () => void
  /** For testers, who may want another look at the same ship. */
  onSame?: () => void
  onTitle: () => void
}>) {
  const { bag, ship } = session.getState()
  const unlocked = delivery.kind === 'sent' ? delivery.response.unlocked : []
  const badges = ACHIEVEMENTS.filter(({ id }) => unlocked.includes(id))

  return (
    <div className='sea appear min-h-dvh px-3 py-6 sm:py-10'>
      <main className='mx-auto grid max-w-4xl items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]'>
        <FinalBill
          shipName={ship.name}
          result={result}
          bag={bag}
          isRanked={delivery.kind !== 'unsent'}
        />

        <div className='space-y-6'>
          <section className='sheet p-4 sm:p-5' aria-live='polite'>
            <Standing delivery={delivery} mode={session.info.mode} />
            <div className='mt-4 flex flex-col gap-3 first:mt-0'>
              <button type='button' className='btn btn-coral' onClick={onAgain}>
                Sail again
              </button>
              {onSame && (
                <button
                  type='button'
                  className='btn btn-paper'
                  onClick={onSame}
                >
                  Same ship again
                </button>
              )}
              <button type='button' className='btn btn-paper' onClick={onTitle}>
                Title screen
              </button>
            </div>
          </section>
          {badges.length > 0 && (
            <section className='sheet p-4 sm:p-5'>
              <h2 className='heading text-xs'>New badges</h2>
              <ul className='mt-4 space-y-4'>
                {badges.map(badge => (
                  <li key={badge.id}>
                    <AchievementBadge achievement={badge} unlocked compact />
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </main>
    </div>
  )
}
