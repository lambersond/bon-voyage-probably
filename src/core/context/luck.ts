import { advance, output } from '../rng'
import type { Ctx } from './types'

export function roll(c: Ctx, min: number, max: number): number {
  c.y.rng = advance(c.y.rng)
  return min + (output(c.y.rng) % (max - min + 1))
}

export const chance = (c: Ctx, percent: number) => roll(c, 1, 100) <= percent

export const pickFor = <T>(c: Ctx, list: readonly T[]): T =>
  list[roll(c, 0, list.length - 1)]!
