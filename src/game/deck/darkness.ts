import type { GameState } from '@/core'

const DARKEST = 238

/**
 * Torchlight in hard-edged rings: closer than `edge`, the dark is this strong.
 * Where the two values differ, they alternate from pixel to pixel.
 */
const RINGS: readonly { edge: number; even: number; odd: number }[] = [
  { edge: 30, even: 0, odd: 0 },
  { edge: 34, even: 0, odd: 110 },
  { edge: 46, even: 110, odd: 110 },
  { edge: 50, even: 110, odd: 185 },
  { edge: 62, even: 185, odd: 185 },
  { edge: 66, even: 185, odd: DARKEST },
]

/** Opacity, 0 to 255, at this distance from the player. */
export const torchAlpha = (distance: number, isEven: boolean) => {
  const ring = RINGS.find(({ edge }) => distance < edge)
  if (!ring) return DARKEST
  return isEven ? ring.even : ring.odd
}

/** From this minute on, a power cut darkens the open deck too. */
const NIGHT = 1220

/** How dark it should be around the player, from 0 to 1. */
export const darkness = (
  { clock, conditions }: Pick<GameState, 'clock' | 'conditions'>,
  isOutside: boolean,
) => {
  if (!conditions.includes('dark')) return 0
  if (!isOutside) return 1
  // Outdoors there is still a sky, until there is not.
  return clock > NIGHT ? 0.6 : 0
}
