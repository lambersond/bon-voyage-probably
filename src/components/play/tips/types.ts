import type { GameState } from '@/core'

/** A piece of advice, given once, when it is of use. */
export interface Tip {
  id: string
  text: string
  isDue: (state: GameState) => boolean
}
