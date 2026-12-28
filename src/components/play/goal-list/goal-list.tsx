import clsx from 'clsx'
import { GoalRows } from './goal-rows'
import type { GoalView } from '@/core'
import type { MouseEvent, SyntheticEvent } from 'react'

/** Opened at the lower edge, it would look as if nothing had happened. */
const show = ({ currentTarget }: SyntheticEvent<HTMLDetailsElement>) => {
  if (currentTarget.open) currentTarget.scrollIntoView({ block: 'nearest' })
}

/** Whoever clicks here goes on with the ship. A key has no such detail. */
const release = ({ currentTarget, detail }: MouseEvent<HTMLElement>) => {
  if (detail > 0) currentTarget.blur()
}

/**
 * The way home, what people have asked for, then what is on today. What is
 * behind folds into one line.
 */
export function GoalList({
  goals,
  favors,
  home,
  clock,
  picked,
  onPick,
  onPaper = false,
}: Readonly<{
  goals: GoalView[]
  /** Those that the player has heard of. */
  favors: GoalView[]
  /** The way to the player's own cabin, while it is worth a line. */
  home?: GoalView
  /** The time, to mark what can be done now. */
  clock?: number
  /** The id of the goal or favor that the arrow leads to. */
  picked?: string
  onPick: (id: string) => void
  /** Colors for a light background. */
  onPaper?: boolean
}>) {
  const asked = favors.filter(q => q.status === 'open')
  const due = goals.filter(q => q.status === 'open')
  const over = [...goals, ...favors].filter(q => q.status !== 'open')
  const missed = over.filter(q => q.status === 'missed').length
  const isAnyOpen = asked.length + due.length > 0
  const rows = { picked, onPick, onPaper }
  const quiet = onPaper ? 'text-slate' : 'text-silver'
  const heading = clsx('pixel-label mt-2 mb-0.5', quiet)
  return (
    <>
      {isAnyOpen && (
        <p className={clsx('mb-1 text-[0.8125rem] leading-tight', quiet)}>
          Pick one, and an arrow shows the way.
        </p>
      )}
      {home && <GoalRows {...rows} goals={[home]} />}
      {asked.length > 0 && (
        <>
          <h3 className={heading}>Favors and errands</h3>
          <GoalRows {...rows} goals={asked} />
        </>
      )}
      {due.length > 0 && (
        <>
          {asked.length > 0 && <h3 className={heading}>Goals</h3>}
          <GoalRows {...rows} goals={due} clock={clock} />
        </>
      )}
      {over.length > 0 && (
        <details onToggle={show}>
          <summary
            className={clsx(heading, 'cursor-pointer')}
            onClick={release}
          >
            Done: {over.length - missed}
            {missed > 0 && `, missed: ${missed}`}
          </summary>
          <GoalRows {...rows} goals={over} />
        </details>
      )}
    </>
  )
}
