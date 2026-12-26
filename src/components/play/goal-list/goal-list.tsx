import clsx from 'clsx'
import { GoalRows } from './goal-rows'
import type { GoalView } from '@/core'

/**
 * The way home, what people have asked for, then what is on today, then what
 * is behind.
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
  const done = favors.filter(q => q.status === 'done')
  const isAnyOpen = [...asked, ...goals].some(q => q.status === 'open')
  const rows = { picked, onPick, onPaper }
  const quiet = onPaper ? 'text-slate' : 'text-silver'
  const heading = clsx('pixel-label mt-2 mb-0.5', quiet)
  return (
    <>
      {isAnyOpen && (
        <p className={clsx('mb-1 text-[0.8125rem] leading-tight', quiet)}>
          Pick one to be led to it.
        </p>
      )}
      {home && <GoalRows {...rows} goals={[home]} />}
      {asked.length > 0 && (
        <>
          <h3 className={heading}>Favors</h3>
          <GoalRows {...rows} goals={asked} />
          <h3 className={heading}>Goals</h3>
        </>
      )}
      <GoalRows {...rows} goals={goals} clock={clock} />
      {done.length > 0 && (
        <>
          <h3 className={heading}>Favors done</h3>
          <GoalRows {...rows} goals={done} />
        </>
      )}
    </>
  )
}
