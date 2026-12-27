import type { Player } from '../player'
import type { Spot } from '@/core'

export interface Style {
  /** Drink below this. */
  thirsty: number
  /** Chance of a careless answer in a dialogue. */
  careless: number
  /** Chance of a step in a random direction. */
  lost: number
  /** Washes before eating and after contact. */
  washes: boolean
  /** Picks up the life jacket at the start. */
  jacket: boolean
  /** Goes after goals at all. */
  goals: boolean
  /** Does favors while no goal calls. */
  helps: boolean
  /** Does the errands that lead below deck as well. */
  dares: boolean
  /** Goes home from this time on, whatever is left to do. */
  bedtime: number
}

/** Something to go and do as soon as `when` holds, any number of times. */
export interface Errand {
  when: (p: Player) => boolean
  targets: (p: Player) => Spot[]
  label?: string
}

export interface Script {
  /** Answers taken before all others. */
  prefer?: string[]
  errands?: Errand[]
  /** Carry on as if there were no countdown. */
  deaf?: boolean
}

/** When a goal can be started, and by when it must be. */
export type GoalWindow = readonly [from: number, by: number]
