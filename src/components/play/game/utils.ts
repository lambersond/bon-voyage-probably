import { formatClock, type GoalView, type PastimeView } from '@/core'
import { canBeRanked, type VoyageInfo } from '@/game/session'

/** How long the player has rested, or how far they are if it is a goal. */
export const timeOf = ({ minutes, goal }: PastimeView) =>
  goal ? `${goal.done} of ${goal.of} min` : `${minutes} min`

/** When a goal can be done, seen from now. */
export const startOf = ({ opensAt }: GoalView, clock: number) =>
  clock < opensAt ? `from ${formatClock(opensAt)}` : 'now'

/** What the menu says about a voyage that cannot count. */
export const standingOf = (info: VoyageInfo) => {
  if (info.mode === 'test') return `This is a test, on ship ${info.seed}.`
  return canBeRanked(info) ? undefined : 'This voyage is not ranked.'
}
