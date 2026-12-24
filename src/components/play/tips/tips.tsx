'use client'

import { useTip } from './use-tip'
import type { GameState } from '@/core'

/** Advice about staying well, at the moment it is needed. */
export function Tips({
  state,
  onMore,
}: Readonly<{ state: GameState; onMore: () => void }>) {
  const { tip, markAsRead } = useTip(state)
  return (
    <div role='status'>
      {tip && (
        <p className='pop max-w-[34rem] border-l-4 border-sky bg-navy/95 px-2.5 py-1.5 text-[0.8125rem] leading-snug font-semibold text-paper roomy:text-base'>
          {tip.text}{' '}
          <button
            type='button'
            className='pointer-events-auto text-sun underline underline-offset-3'
            onClick={() => {
              markAsRead(tip.id)
              onMore()
            }}
          >
            More<span className='pointer-coarse:hidden'> (H)</span>
          </button>
        </p>
      )}
    </div>
  )
}
