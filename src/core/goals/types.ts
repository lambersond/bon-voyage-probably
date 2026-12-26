import type { Ctx } from '../context'
import type { PastimeId, PropKind, RoomKind, TileKind } from '../types'

/** A goal done by one choice at a place. */
export interface GoalOffer {
  label: string
  hint: string
  minutes: number
  cost?: number
  /**
   * Props, or the tiles of the pool. Whoever picks the goal is led to the
   * first. Staff in the room offer it too.
   */
  props: string[]
  effect?: (c: Ctx) => void
  text: string[]
}

/** A goal done by settling down somewhere, all at once or in parts. */
export interface GoalPastime {
  id: PastimeId
  minutes: number
  text: string[]
}

export interface GoalDef {
  id: string
  label: string
  points: number
  /** Can be started from here until `by`. */
  from: number
  by: number
  room: RoomKind
  /** Goals with neither an offer nor a pastime are counted by the rules. */
  offer?: GoalOffer
  pastime?: GoalPastime
  /** Where to go, if the name of the room does not say it. */
  where?: string
  /** What to walk up to, if there is no offer that says it. */
  at?: PropKind | TileKind
}

/** A goal as a choice. `spend` lets the time pass. */
export interface OfferedGoal {
  label: string
  hint: string
  cost: number
  disabled: boolean
  run: (c: Ctx, spend: (c: Ctx, minutes: number) => void) => void
}
