import { Img } from '../img'
import { savePng } from '../png'
import { rng, wrap } from '../utils'
import { cloud, ramp } from './scenery'
import { smallShip } from './small-ship'
import { PICTURES, type Color } from '@/game/atlas'

/** The same picture, turned around its middle. */
const rotated = (src: Img, angle: number) => {
  const size = Math.ceil(Math.hypot(src.w, src.h))
  const out = new Img(size, size)
  const c = Math.cos(angle)
  const s = Math.sin(angle)
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const dx = x - size / 2
      const dy = y - size / 2
      const px = src.get(
        Math.round(dx * c + dy * s + src.w / 2),
        Math.round(-dx * s + dy * c + src.h / 2),
      )
      if (px) out.set(x, y, px)
    }
  return out
}

/** Below 1 inside the ellipse, above 1 outside it. */
const ellipse =
  (cx: number, cy: number, rx: number, ry: number) => (x: number, y: number) =>
    ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2
const outer = ellipse(172, 104, 128, 94)
const hollow = ellipse(100, 92, 64, 50)

const LIGHTER = { N: 'D', D: 'B', B: 'b', T: 't', t: 'a' } as const

/** The colors of the wave, from the hollow outwards. */
const BANDS: readonly (readonly [number, keyof typeof LIGHTER])[] = [
  [1.07, 'N'],
  [1.2, 'D'],
  [1.42, 'B'],
  [1.5, 'T'],
  [1.54, 't'],
  [1.75, 'B'],
]

/** The sea in front, by how far below its surface. */
const seaColor = (depth: number): Color => {
  if (depth < 1) return 'i'
  if (depth < 3) return 'b'
  return depth < 12 ? 'B' : 'D'
}

export const drawRogueWave = () => {
  const { width, height, url } = PICTURES.rogueWave
  const img = new Img(width, height)
  ramp(img, 0, height, ['N', 'G', 'G', 'g', 'a', 'Y'])
  const r = rng(9)
  cloud(
    img,
    20,
    26,
    [
      [0, -4, 10],
      [18, -8, 13],
      [40, -4, 11],
      [58, 0, 7],
      [-16, 0, 8],
    ],
    'G',
    'N',
  )
  cloud(
    img,
    112,
    14,
    [
      [0, -4, 9],
      [18, -6, 11],
      [36, -2, 8],
    ],
    'G',
    'N',
  )
  for (const [a, b, c, d] of [
    [44, 28, 38, 42],
    [38, 42, 44, 42],
    [44, 42, 36, 60],
  ] as const) {
    img.line(a, b, c, d, 'W')
    img.line(a + 1, b, c + 1, d, 'Y')
  }

  const gaps = Array.from({ length: 64 * 32 }, () => r() < 0.55)
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      if (outer(x, y) > 1 || hollow(x, y) < 1) continue
      // Bands follow the curl, so the water seems to climb and turn over.
      const d = Math.sqrt(hollow(x, y))
      const a = Math.atan2((y - 92) / 50, (x - 100) / 64)
      const v = d + 0.035 * Math.sin(a * 5 + 1) + 0.015 * Math.sin(a * 13)
      const color = BANDS.find(([edge]) => v < edge)?.[1] ?? 'D'
      const k = v * 26 + 0.8 * Math.sin(a * 4)
      const row = Math.floor(k)
      const cell = Math.floor((a + 4) * 5 + row * 0.37)
      const isRipple = row % 2 === 0 && gaps[wrap(row * 64 + cell, gaps.length)]
      img.set(x, y, isRipple ? LIGHTER[color] : color)
    }

  // Foam: heavy and tumbling at the lip, a thin trim along the back
  const foam: [number, number, number][] = []
  for (let a = -2.62; a < -0.95; a += 0.035) {
    const lip = Math.max(0, Math.min(1, (-1.75 - a) / 0.8))
    const n = 1 + Math.round(lip * 3)
    for (let i = 0; i < n; i++)
      foam.push([
        172 + Math.cos(a) * 128 + (r() - 0.3) * 9 * lip,
        104 + Math.sin(a) * 94 + r() * (2 + 11 * lip),
        1.6 + r() * 1.6 + lip * 2.6,
      ])
  }
  for (let i = 0; i < 16; i++)
    foam.push([54 + r() * 14, 56 + i * 1.2 + r() * 3, 4.4 - i * 0.2])
  for (const [x, y, s] of foam) img.ellipse(x + 1, y + 2, s, s, 'b')
  for (const [x, y, s] of foam)
    img.ellipse(x + 0.5, y + 1, s - 0.3, s - 0.6, 'i')
  for (const [x, y, s] of foam) img.ellipse(x, y, s - 0.8, s - 1, 'W')
  for (let i = 0; i < 70; i++) {
    const x = 42 + r() * 40
    const y = 62 + r() * 36
    if (r() < 0.75) img.rect(x, y, r() < 0.4 ? 2 : 1, r() < 0.3 ? 2 : 1, 'W')
  }

  // The sea in front, already leaning in
  for (let x = 0; x < width; x++) {
    const top = 100 + Math.sin(x * 0.05 + 1) * 5 - Math.max(0, x - 120) * 0.05
    for (let y = Math.floor(top); y < height; y++) {
      const d = y - top
      img.set(x, y, seaColor(d))
    }
  }
  for (let i = 0; i < 40; i++) {
    const x = r() * width
    const y = 110 + r() * 49
    img.rect(x, y, 4 + r() * 10, 1, y > 124 ? 'B' : 'b')
  }
  const ship = rotated(smallShip(), -0.32)
  img.blit(ship, 58, 49)
  for (const [x, y, s] of [
    [62, 103, 4],
    [70, 105, 5],
    [80, 106, 4],
    [92, 105, 5],
    [104, 103, 4],
    [114, 100, 4],
    [121, 97, 3],
  ] as const) {
    img.ellipse(x, y + 1, s * 1.5, s, 'b')
    img.ellipse(x, y, s * 1.4, s - 1, 'W')
  }
  savePng(img, url)
}
