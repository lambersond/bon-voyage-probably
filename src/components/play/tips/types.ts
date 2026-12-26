import type { GameState } from '@/core'

/** A piece of advice, given once, when it is of use. */
export interface Tip {
  id: string
  text: string
  /** Which panel says more about it. */
  panel: 'health' | 'bag'
  isDue: (state: GameState) => boolean
}
