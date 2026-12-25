import type { PastimeView } from '@/core'

/** How long the player has rested, or how far they are if it is a goal. */
export const timeOf = ({ minutes, goal }: PastimeView) =>
  goal ? `${goal.done} of ${goal.of} min` : `${minutes} min`
