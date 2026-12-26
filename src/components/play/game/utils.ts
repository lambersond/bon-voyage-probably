import {
  favorViews,
  formatClock,
  type GameState,
  type GoalView,
  type PastimeView,
  HOME,
  wayHome,
} from '@/core'
import { destination } from '@/game/deck/guide'
import { canBeRanked, type VoyageInfo } from '@/game/session'

/** How long the player has rested, or how far they are if it is a goal. */
export const timeOf = ({ minutes, goal }: PastimeView) =>
  goal ? `${goal.done} of ${goal.of} min` : `${minutes} min`

/** What the banner says about the goal or the favor that they are led to. */
export function leadOf(state: GameState, picked?: string) {
  if (picked === HOME) return wayHome(state, picked)
  const isPicked = ({ id, status }: GoalView) =>
    id === picked && status === 'open'
  const goal = state.goals.find(g => isPicked(g))
  if (goal) {
    const { label, opensAt } = goal
    const isLater = state.clock < opensAt
    return { label, time: isLater ? `from ${formatClock(opensAt)}` : 'now' }
  }
  const favor = favorViews(state).find(f => isPicked(f))
  if (!favor) return
  // The arrow leads to the right room. The rest is searching.
  const isThere = !destination(state, picked)
  return { label: favor.label, time: isThere ? 'look around' : undefined }
}

/** What the menu says about a voyage that cannot count. */
export const standingOf = (info: VoyageInfo) => {
  if (info.mode === 'test') return `This is a test, on ship ${info.seed}.`
  return canBeRanked(info) ? undefined : 'This voyage is not ranked.'
}
