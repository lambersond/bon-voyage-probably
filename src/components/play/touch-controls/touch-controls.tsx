'use client'

import clsx from 'clsx'
import { Pad } from './pad'
import type { Walker } from '@/game/walker'

export function TouchControls({
  walker,
  prompt,
  waitMinutes,
}: Readonly<{
  walker: Walker
  /** What the Use button would do right now. */
  prompt?: string
  waitMinutes: number
}>) {
  return (
    <div className='play-touch'>
      <Pad walker={walker} />
      <div className='thumbs flex flex-col items-center gap-[min(1rem,1.5dvh)]'>
        <button
          type='button'
          // Pointer down feels faster than click. Click is for screen readers.
          onPointerDown={event => {
            event.preventDefault()
            walker.use()
          }}
          onClick={event => {
            if (event.detail === 0) walker.use()
          }}
          onContextMenu={event => event.preventDefault()}
          className={clsx(
            'font-pixel grid size-24 touch-none [@media(max-height:500px)]:size-20 place-items-center rounded-full text-sm select-none',
            'border-4 border-paper active:translate-y-1',
            prompt ? 'bg-coral text-white' : 'bg-slate text-paper',
          )}
        >
          Use
        </button>
        <button
          type='button'
          onClick={() => walker.wait()}
          className='btn btn-paper btn-small'
        >
          Wait {waitMinutes} min
        </button>
      </div>
    </div>
  )
}
