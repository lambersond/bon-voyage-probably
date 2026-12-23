import { Img } from '../img'
import { rng } from '../utils'
import type { Color } from '@/game/atlas'

/** Most windows are dark. Some are lit, and one kind has the television on. */
const WINDOWS: readonly Color[] = ['Y', 't']

/** The hull below the line: navy, a thin yellow stripe, then red. */
const stripe = (y: number): Color => {
  if (y < 84) return 'N'
  return y < 86 ? 'Y' : 'R'
}

/** The ship in profile, bow to the right. Waterline is the bottom row. */
export const bigShip = () => {
  const s = new Img(190, 92)
  const deck = (x0: number, x1: number, y: number, h: number) => {
    s.rect(x0, y, x1 - x0, h, 'W')
    s.rect(x0, y + h - 1, x1 - x0, 1, 's')
  }
  // Hull
  s.poly(
    [
      [6, 60],
      [150, 60],
      [184, 56],
      [170, 92],
      [14, 92],
      [8, 80],
    ],
    'W',
  )
  for (let y = 78; y < 92; y++)
    for (let x = 0; x < 190; x++) if (s.get(x, y)) s.set(x, y, stripe(y))
  for (let x = 14; x < 160; x += 6) {
    s.rect(x, 72, 2, 2, 'N')
    s.set(x, 72, 'b')
  }
  s.rect(8, 66, 164, 1, 's')
  s.line(150, 59, 184, 55, 'g')
  s.rect(166, 68, 3, 5, 'g')
  s.rect(164, 73, 7, 1, 'g')
  // Decks
  deck(12, 152, 51, 9)
  for (let x = 18; x < 138; x += 15) {
    s.rect(x + 1, 54, 11, 3, 'O')
    s.rect(x, 54, 13, 1, 'O')
    s.rect(x + 2, 57, 9, 1, 'R')
    s.rect(x + 2, 52, 9, 2, 'c')
    s.rect(x + 3, 53, 7, 1, 'N')
  }
  const r = rng(3)
  const rows: [number, number, number][] = [
    [18, 146, 44],
    [22, 143, 37],
    [28, 140, 30],
  ]
  for (const [a, b, y] of rows) {
    deck(a, b, y, 7)
    for (let x = a + 3; x < b - 4; x += 5) {
      const lit = Math.floor(r() * 7)
      s.rect(x, y + 1, 3, 3, WINDOWS[lit] ?? 'D')
      s.rect(x, y + 4, 4, 1, 'b')
    }
  }
  // Bridge
  s.rect(124, 24, 24, 6, 'W')
  s.rect(126, 25, 22, 3, 'N')
  s.rect(140, 25, 5, 1, 'b')
  s.rect(129, 25, 4, 1, 'b')
  // Pool deck
  deck(36, 124, 27, 3)
  for (let x = 40; x < 122; x += 4) s.rect(x, 24, 1, 3, 'g')
  s.rect(40, 24, 82, 1, 'g')
  for (const [x, c] of [
    [84, 'R'],
    [94, 'Y'],
    [104, 't'],
    [114, 'M'],
  ] as const) {
    s.rect(x + 2, 21, 1, 6, 'w')
    s.rect(x, 21, 5, 1, c)
    s.rect(x + 1, 20, 3, 1, c)
  }
  // Water slide, slightly too tall
  s.rect(40, 9, 1, 18, 'g')
  s.rect(48, 9, 1, 18, 'g')
  s.rect(38, 7, 13, 2, 'M')
  for (let i = 0; i < 3; i++) {
    s.line(39, 10 + i * 5, 50, 13 + i * 5, 'Y')
    s.line(39, 11 + i * 5, 50, 14 + i * 5, 'O')
    s.set(50, 15 + i * 5, 'O')
  }
  s.line(50, 25, 57, 27, 'Y')
  // Funnel
  s.poly(
    [
      [60, 6],
      [78, 6],
      [84, 27],
      [62, 27],
    ],
    'M',
  )
  s.poly(
    [
      [59, 3],
      [77, 3],
      [78, 7],
      [60, 7],
    ],
    'N',
  )
  for (let y = 7; y < 27; y++)
    s.rect(60 + Math.floor((y - 6) / 10), y, 2, 1, 'V')
  s.ellipse(71, 16, 5, 5, 'Y')
  s.rect(68, 14, 1, 2, 'K')
  s.rect(73, 14, 1, 2, 'K')
  s.rect(69, 18, 4, 1, 'K')
  // Mast and flags
  s.rect(134, 10, 2, 14, 'W')
  s.rect(130, 13, 10, 1, 's')
  s.rect(131, 9, 8, 2, 'g')
  s.outline()
  const flags: Color[] = ['R', 'Y', 't', 'M', 'l']
  const string = (x0: number, y0: number, x1: number, y1: number) => {
    const n = Math.floor((x1 - x0) / 5)
    for (let x = x0; x <= x1; x++) {
      const t = (x - x0) / (x1 - x0)
      s.set(x, y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * 5 - 1, 'G')
    }
    for (let i = 1; i < n; i++) {
      const t = i / n
      const x = Math.round(x0 + (x1 - x0) * t)
      const y = Math.round(y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * 5)
      const c = flags[i % flags.length]!
      s.rect(x, y, 3, 2, c)
      s.set(x + 1, y + 2, c)
    }
  }
  string(80, 5, 134, 10)
  string(136, 10, 178, 52)
  return s
}
