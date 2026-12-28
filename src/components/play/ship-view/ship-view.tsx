'use client'

import { useDeck } from './use-deck'
import { useFit } from './use-fit'
import type { GameSession } from '@/game/session'
import type { Walker } from '@/game/walker'
import type { CSSProperties, ReactNode, Ref } from 'react'

/** The ship, drawn by Phaser, at the largest crisp size that fits. */
export function ShipView({
  session,
  walker,
  picked,
  onReady,
  viewRef,
  children,
  below,
}: Readonly<{
  session: GameSession
  walker: Walker
  /** The id of the goal that the arrow leads to. */
  picked?: string
  onReady: () => void
  viewRef: Ref<HTMLDivElement>
  /** Shown on top of the picture. */
  children: ReactNode
  /** Shown over the picture on large screens and under it on phones. */
  below: ReactNode
}>) {
  const { stageRef, fit, space } = useFit()
  const { hostRef, failed, retry } = useDeck(session, walker, picked, onReady)

  return (
    <div
      ref={stageRef}
      className='play-stage'
      style={
        {
          '--below': `${space.below}px`,
          '--high': space.high ? `${space.high}px` : undefined,
        } as CSSProperties
      }
    >
      <div
        ref={viewRef}
        tabIndex={0}
        role='application'
        aria-label='The ship. Move with W A S D or the arrow keys. Press E to talk or use things.'
        className='view'
        style={
          fit
            ? {
                left: fit.left,
                top: fit.top,
                width: fit.width,
                height: fit.height,
              }
            : { visibility: 'hidden' }
        }
      >
        <div
          ref={hostRef}
          className='view-canvas'
          style={{ transform: `scale(${fit?.scale ?? 1})` }}
        />
        {failed ? (
          <div className='absolute inset-0 grid place-items-center bg-navy p-4 text-center'>
            <div>
              <p>The ship didn&apos;t load. Your voyage is saved.</p>
              <button type='button' className='btn mt-4' onClick={retry}>
                Try again
              </button>
            </div>
          </div>
        ) : (
          children
        )}
      </div>
      {below}
    </div>
  )
}
