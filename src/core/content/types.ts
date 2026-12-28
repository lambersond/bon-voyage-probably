import type { IncidentId, ItemId } from '../types'

/** What a line may depend on. */
export interface Mood {
  clock: number
  outbreak: number
  suspicion: number
  health: number
  dark: boolean
  sick: boolean
  bitten: boolean
  /** Guests who are satisfied right now. */
  zombies: number
  seen: (id: IncidentId) => boolean
  /** The wave has come. It counts as seen once it is announced. */
  afterWave: boolean
  /** Scheduled for later in this run and still to come. */
  due: (id: IncidentId) => boolean
  flag: (name: string) => boolean
  carries: (id: ItemId) => boolean
}

/** Something that hangs on a wall for as long as it is true. */
export interface Notice {
  text: string
  when: (m: Mood) => boolean
}

export interface Line {
  text: string | readonly string[]
  /** Lines with a condition are said first, while it holds. */
  when?: (m: Mood) => boolean
}
