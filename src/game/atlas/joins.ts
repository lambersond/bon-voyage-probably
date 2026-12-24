import type { Joins } from './types'

const N = 1
const E = 2
const S = 4
const W = 8
const NE = 16
const SE = 32
const SW = 64
const NW = 128

/** Neighbor bits. A bit is set when that neighbor joins with this one. */
export const JOIN = { N, E, S, W, NE, SE, SW, NW } as const

export const mask4 = (join: Joins) =>
  (join(0, -1) ? N : 0) |
  (join(1, 0) ? E : 0) |
  (join(0, 1) ? S : 0) |
  (join(-1, 0) ? W : 0)

export const mask8 = (join: Joins) =>
  mask4(join) |
  (join(1, -1) ? NE : 0) |
  (join(1, 1) ? SE : 0) |
  (join(-1, 1) ? SW : 0) |
  (join(-1, -1) ? NW : 0)

/** The remainder, never negative. */
export const mod = (n: number, m: number) => ((n % m) + m) % m
