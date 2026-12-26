import { awake } from './awake'
import { toStairs } from './to-stairs'
import type { Player } from './player'

/** Someone who has walked up to the stairs down, and faces them. */
export function atStairs(seed: string): Player {
  const p = awake(seed)
  toStairs(p, 10)
  return p
}
