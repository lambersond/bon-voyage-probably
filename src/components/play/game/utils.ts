import { formatClock, type GoalView, type PastimeView } from '@/core'

/** How long the player has rested, or how far they are if it is a goal. */
export const timeOf = ({ minutes, goal }: PastimeView) =>
  goal ? `${goal.done} of ${goal.of} min` : `${minutes} min`

/** When a goal can be done, seen from now. */
export const startOf = ({ opensAt }: GoalView, clock: number) =>
  clock < opensAt ? `from ${formatClock(opensAt)}` : 'now'
