import { Img } from '../img'
import { rng, wrap } from '../utils'
import { TILE, TILE_ANIM_FRAMES, type Color } from '@/game/atlas'

/** Tiling background patterns are drawn on a 64x32 field that wraps. */
const field = (fill: Color) => new Img(64, 32, fill)
const wset = (f: Img, x: number, y: number, c: Color) =>
  f.set(wrap(x, f.w), wrap(y, f.h), c)
/** Cuts one tile out of a field. */
export const fieldTile = (f: Img, pos: number) =>
  f.crop((pos % 4) * TILE, Math.floor(pos / 4) * TILE, TILE, TILE)

/** Teak: long narrow planks, thin seams, soft grain, and very few joints. */
export const teakField = () => {
  const f = field('p')
  const r = rng(11)
  const grain = (y: number, len: number, c: Color) => {
    const x0 = Math.floor(r() * 64)
    for (let i = 0; i < len; i++) wset(f, x0 + i, y, c)
  }
  const joints = [9, 41, 24, 57, 3, 34, 50, 18]
  for (const [row, j] of joints.entries()) {
    const y = row * 4
    for (let x = 0; x < 64; x++) wset(f, x, y + 3, 'o')
    grain(y, 7 + Math.floor(r() * 8), 'o')
    grain(y + 2, 5 + Math.floor(r() * 6), 'o')
    if (row % 2) grain(y + 1, 6 + Math.floor(r() * 5), 'c')
    for (let i = 0; i < 3; i++) wset(f, j, y + i, 'w')
    wset(f, j, y + 3, 'w')
  }
  return f
}

/** How far a swell hangs down, from the middle of a ripple outwards. */
const swellDip = (k: number) => {
  if (k === 0) return 0
  return k < 3 || k > 9 ? 1 : 2
}

/** Sea: broken lines of scalloped swell, rolling one ripple per loop. */
export const seaField = (frame: number) => {
  const f = field('B')
  const swells: [number, number, number, number][] = [
    [3, 2, 25, 1],
    [38, 5, 17, -1],
    [16, 9, 18, -1],
    [50, 13, 21, 1],
    [6, 18, 17, -1],
    [34, 20, 22, 1],
    [58, 26, 18, 1],
    [20, 27, 20, -1],
  ]
  for (const [x, y, len, way] of swells)
    for (let i = 0; i < len; i++) {
      const k = wrap(i - frame * 3 * way, 12)
      const dip = swellDip(k)
      const end = i < 2 || i >= len - 2
      wset(f, x + i, y + dip, k === 0 && !end ? 'i' : 'b')
      if (!end) wset(f, x + i + 1, y + dip + 2, 'D')
    }
  return f
}

/** Pool: a shifting net of light, from the borders between drifting cells. */
export const poolField = (frame: number) => {
  const f = new Img(32, 32, 't')
  const r = rng(5)
  const turn = (frame / TILE_ANIM_FRAMES) * Math.PI * 2
  const cells = Array.from({ length: 12 }, (_, i) => {
    const row = Math.floor(i / 3)
    const a = r() * Math.PI * 2
    return {
      x: (i % 3) * 10.7 + (row % 2) * 5.3 + r() * 3 + Math.cos(turn + a) * 1.3,
      y: row * 8 + r() * 3 + Math.sin(turn + a) * 1.3,
    }
  })
  const gap = (a: number, b: number) => {
    const d = wrap(a - b, 32)
    return Math.min(d, 32 - d)
  }
  for (let y = 0; y < 32; y++)
    for (let x = 0; x < 32; x++) {
      const [a = 0, b = 0] = cells
        .map(c => Math.hypot(gap(x, c.x), gap(y, c.y)))
        .toSorted((p, q) => p - q)
      if (b - a < 0.75) f.set(x, y, 'a')
    }
  return f
}
