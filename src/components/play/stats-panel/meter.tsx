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
}: Readonly<{
  stat: MeterStat
  label: string
  /** A CSS color. */
  fill: string
  value: number
  change?: Change
}>) {
  const warning = warningFor(stat, value)
  const shown = Math.round(value)
  return (
    <li className='relative flex items-center gap-2'>
      <Icon name={stat} />
      <div className='min-w-0 flex-1'>
        <div className='mb-1 flex min-h-4 items-center justify-between gap-1'>
          <span
            className={clsx(
              'pixel-label truncate',
              warning && 'max-sm:sr-only [@media(max-height:500px)]:sr-only',
            )}
          >
            {label}
          </span>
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
