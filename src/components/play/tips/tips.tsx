import type { Tip } from './types'

const KEYS: Record<Tip['panel'], string> = { health: 'H', bag: 'B' }

/** Advice, at the moment it is needed. */
export function Tips({
  tip,
  onMore,
}: Readonly<{ tip?: Tip; onMore: (panel: Tip['panel']) => void }>) {
  return (
    // Always there, because screen readers only notice what changes in it.
    <div role='status'>
      {tip && (
        <p className='pop max-w-[34rem] border-l-4 border-sky bg-navy/95 px-2.5 py-1.5 text-[0.8125rem] leading-snug font-semibold text-paper @max-[330px]:px-2 @max-[330px]:py-1 @max-[330px]:text-xs @max-[330px]:leading-tight @max-[250px]:text-[0.625rem] roomy:text-base'>
          {tip.text}{' '}
          <button
            type='button'
            className='pointer-events-auto text-sun underline underline-offset-3'
            onClick={() => onMore(tip.panel)}
          >
            More
            <span className='pointer-coarse:hidden'> ({KEYS[tip.panel]})</span>
          </button>
        </p>
      )}
    </div>
  )
}
