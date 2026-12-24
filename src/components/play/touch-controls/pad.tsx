'use client'

import clsx from 'clsx'
import { usePad } from './use-pad'
import type { Dir } from '@/core'
import type { Walker } from '@/game/walker'

const ARMS: { dir: Dir; className: string; turn: string }[] = [
  { dir: 'up', className: 'left-1/3 top-0', turn: '-rotate-90' },
  { dir: 'down', className: 'left-1/3 bottom-0', turn: 'rotate-90' },
  { dir: 'left', className: 'left-0 top-1/3', turn: 'rotate-180' },
  { dir: 'right', className: 'right-0 top-1/3', turn: '' },
]

/** Slide a thumb around the pad to change direction without lifting it. */
export function Pad({ walker }: Readonly<{ walker: Walker }>) {
  const { lit, handlers } = usePad(walker)
  return (
    <div
      className='pad'
      role='group'
      aria-label='Move'
      onContextMenu={event => event.preventDefault()}
      {...handlers}
    >
      <div className='absolute top-1/3 left-1/3 size-1/3 bg-slate' />
      {ARMS.map(({ dir, className, turn }) => (
        <div
          key={dir}
          className={clsx(
            'absolute grid size-1/3 place-items-center',
            className,
            lit === dir ? 'bg-sun text-ink' : 'bg-slate text-paper',
          )}
        >
          <svg
            viewBox='0 0 8 8'
            className={clsx('size-6', turn)}
            shapeRendering='crispEdges'
            aria-hidden
          >
            <path fill='currentColor' d='M2 0h2v1h1v1h1v1h1v2H6v1H5v1H4v1H2z' />
          </svg>
        </div>
      ))}
    </div>
  )
}
