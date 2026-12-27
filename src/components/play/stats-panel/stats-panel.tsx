'use client'

import clsx from 'clsx'
import { Meter } from './meter'
import { Purse } from './purse'
import { useStatChanges } from './use-stat-changes'
import { chipsOf } from './utils'
import { Icon } from '@/components/common/icon'
import { deckAt, isCodeRed, roomNameAt, type GameState } from '@/core'
import type { MeterStat } from './types'
import type { GameSession } from '@/game/session'

const METERS: { stat: MeterStat; label: string; fill: string }[] = [
  { stat: 'health', label: 'Health', fill: 'var(--color-coral)' },
  { stat: 'hydration', label: 'Water', fill: 'var(--color-sky)' },
  { stat: 'suspicion', label: 'Suspicion', fill: 'var(--color-tang)' },
]

export function StatsPanel({
  session,
  state,
  onHealth,
}: Readonly<{
  session: GameSession
  state: GameState
  /** Opens the guide to staying healthy. */
  onHealth: () => void
}>) {
  const { stats, outbreak, ship, player } = state
  const changes = useStatChanges(session)
  const codeRed = isCodeRed(outbreak)
  const chips = chipsOf(state)

  return (
    <section
      aria-label='How you are doing'
      className='play-stats bg-navy p-2 lg:p-3'
    >
      <div className='play-meters'>
        <ul className='grid grid-cols-2 gap-x-3 gap-y-1.5 min-[900px]:grid-cols-1 min-[900px]:gap-y-2.5 sideways:grid-cols-1'>
          {METERS.map(({ stat, label, fill }) => (
            <Meter
              key={stat}
              stat={stat}
              label={label}
              fill={fill}
              value={stats[stat]}
              change={changes[stat]}
              onHelp={stat === 'health' ? onHealth : undefined}
            />
          ))}
          <li className='flex items-center min-[900px]:hidden'>
            <Purse money={stats.money} change={changes.money} />
          </li>
        </ul>
        <div className='mt-2 flex items-center gap-1.5 sideways:mt-1.5 sideways:flex-wrap'>
          <span className='mr-auto max-[900px]:hidden'>
            <Purse money={stats.money} change={changes.money} />
          </span>
          <span
            className={clsx(
              'pixel-label flex items-center gap-1.5 py-0.5 pr-2 pl-1 whitespace-nowrap sideways:text-[0.5625rem]',
              codeRed
                ? 'bg-coral text-white'
                : 'bg-ink text-silver sideways:hidden',
            )}
          >
            <Icon name='outbreak' />
            <span className='pt-0.5'>
              {codeRed ? (
                'Code red: '
              ) : (
                <>
                  Ill<span className='max-[900px]:sr-only'> aboard</span>:{' '}
                </>
              )}
              {Math.round(outbreak)}%
            </span>
          </span>
          <span className='play-room pixel-label min-w-0 flex-1 truncate pr-1 text-right text-paper md:hidden'>
            {/* There is only room for both where it may take two lines. */}
            <span className='hidden sideways:inline'>
              Deck {deckAt(ship, player).number}:{' '}
            </span>
            {roomNameAt(ship, player)}
          </span>
        </div>
      </div>
      {chips.length > 0 && (
        <ul className='play-chips mt-1.5 flex flex-wrap gap-1.5'>
          {chips.map(chip => (
            <li
              key={chip}
              className='pixel-label bg-sun px-2 pt-1.5 pb-1 text-ink sideways:py-1 sideways:text-[0.5625rem]'
            >
              {chip}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
