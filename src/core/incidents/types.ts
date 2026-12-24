import type { Ctx, SceneFn } from '../context'
import type { IncidentId } from '../types'

export interface Rule {
  /** Earliest start is drawn from this range. */
  from: readonly [number, number]
  /** After this it no longer happens. */
  to: number
  /** Whether it can happen right now, where the player stands. */
  ready: (c: Ctx) => boolean
  /** Changes to the ship before the player is asked anything. */
  setup?: (c: Ctx) => void
}

export interface Incident {
  id: IncidentId
  rule: Rule
  /** Its own scene, under its id, and those that follow from it. */
  scenes: Record<string, SceneFn>
}
