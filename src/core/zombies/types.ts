import type { Npc } from '../types'

/** From every tile to the nearest of some others. -1 where no way leads. */
export type Steps = Int16Array

/** What draws those who are up and about. */
export interface Lures {
  /** 1 where they walk. */
  floor: Uint8Array
  player: Steps
  /** Guests who still have complaints. */
  guests: Steps
  buffet: Steps
  homeOf: (npc: Npc) => Steps
}

/** Somebody who is up and about, and where they are going. */
export interface Walker {
  npc: Npc
  at: number
  /** Steps they have left. */
  left: number
  /** The tiles beside them that are closer. */
  ways: number[]
}
