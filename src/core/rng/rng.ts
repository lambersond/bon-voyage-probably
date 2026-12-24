import type { Rng } from './types'

/** Integer-only hashing and random numbers, identical in every JS engine. */

export function hash(text: string): number {
  let h = 2_166_136_261 ^ text.length
  for (let i = 0; i < text.length; i++) {
    h = Math.imul(h ^ text.codePointAt(i)!, 16_777_619)
  }
  h ^= h >>> 16
  h = Math.imul(h, 2_246_822_507)
  h ^= h >>> 13
  h = Math.imul(h, 3_266_489_909)
  return (h ^ (h >>> 16)) >>> 0
}

export function advance(state: number): number {
  return (state + 1_831_565_813) >>> 0
}

export function output(state: number): number {
  let t = state
  t = Math.imul(t ^ (t >>> 15), t | 1)
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
  return (t ^ (t >>> 14)) >>> 0
}

export function makeRng(seed: string): Rng {
  let state = hash(seed)
  const next = () => {
    state = advance(state)
    return output(state)
  }
  const int = (min: number, max: number) =>
    max <= min ? min : min + (next() % (max - min + 1))
  return {
    int,
    chance: percent => next() % 100 < percent,
    pick: list => list[int(0, list.length - 1)]!,
    shuffle: list => {
      const out = [...list]
      for (let i = out.length - 1; i > 0; i--) {
        const j = int(0, i)
        const a = out[i]!
        out[i] = out[j]!
        out[j] = a
      }
      return out
    },
  }
}
