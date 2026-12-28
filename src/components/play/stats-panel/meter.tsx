import clsx from 'clsx'
import { StatChange } from './stat-change'
import { warningFor } from './utils'
import { Warning } from './warning'
import { Icon } from '@/components/common/icon'
import type { Change, MeterStat } from './types'
import type { CSSProperties } from 'react'

/** One list item: a stat from 0 to 100 as a bar. */
export function Meter({
  stat,
  label,
  fill,
  value,
  change,
  onHelp,
}: Readonly<{
  stat: MeterStat
  label: string
  /** A CSS color. */
  fill: string
  value: number
  change?: Change
  /** Opens a guide to this stat. */
  onHelp?: () => void
}>) {
  const warning = warningFor(stat, value)
  const shown = Math.round(value)
  const name = (
    <span
      className={clsx(
        'pixel-label truncate',
        warning && 'max-sm:sr-only sideways:sr-only',
      )}
    >
      {label}
    </span>
  )
  return (
    <li className='relative flex items-center gap-2'>
      <Icon name={stat} />
      <div className='min-w-0 flex-1'>
        <div className='mb-1 flex min-h-4 items-center justify-between gap-1'>
          {onHelp ? (
            <button
              type='button'
              onClick={onHelp}
              // Larger than it looks, to be easy to press.
              className='relative flex min-w-0 items-center gap-1.5 after:absolute after:-inset-x-2 after:-top-2 after:-bottom-3'
            >
              {name}
              <span className='pixel-label bg-sun px-1 pt-1 pb-0.5 text-ink max-[329px]:px-0.5'>
                ?<span className='sr-only'> How to take care of it</span>
              </span>
            </button>
          ) : (
            name
          )}
          {warning ? (
            <Warning>{warning}</Warning>
          ) : (
            <span className='pixel-label text-silver'>{shown}</span>
          )}
        </div>
        <div
          role='meter'
          aria-label={label}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={shown}
          aria-valuetext={warning ? `${shown}, ${warning}` : `${shown}`}
          className='meter'
          style={{ '--fill': fill } as CSSProperties}
        >
          <span style={{ width: `${value}%` }} />
        </div>
      </div>
      <StatChange key={change?.id} change={change} />
    </li>
  )
}
