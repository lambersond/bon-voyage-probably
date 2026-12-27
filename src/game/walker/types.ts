import type { Action, Dir } from '@/core'

/** A step that has begun. */
export interface Step {
  dir: Dir
  /** What to tell the game on arrival. */
  action: Action
  /** How long it takes, in milliseconds. */
  ms: number
  /** Over stairs, to another deck. */
  isClimb: boolean
}
