import clsx from 'clsx'
import type { Change } from './types'

/** A number that floats past and fades. Give it the change's id as its key. */
export function StatChange({
  change,
  unit = '',
}: Readonly<{ change?: Change; unit?: string }>) {
  if (!change) return
  return (
    <span
      aria-hidden
      className={clsx(
        'drift pixel-label absolute -top-1 right-0 z-10 px-1.5 pt-1 pb-0.5',
        'pointer-events-none bg-sun text-ink motion-reduce:hidden',
      )}
    >
      {change.delta > 0 ? '+' : '-'}
      {unit}
      {Math.abs(change.delta)}
    </span>
  )
}
