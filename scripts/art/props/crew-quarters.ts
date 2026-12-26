import { wardrobe } from './cabin'
import { JOIN, type Color } from '@/game/atlas'
import type { PropArt } from './types'

const { E, W } = JOIN

/** Two beds in the space of one. */
export const bunk: PropArt = (img, _j, v) => {
  img.art(
    `
    .KKKKKKKKKKKKKK.
    KssssssssssssssK
    KggggggggggggggK
    KKKKKKKKKKKKKKKK
    KWWWWWWWWWWWWWWK
    KWsWWWWWWWWWWsWK
    KsWWWWWWWWWWWWsK
    KggggggggggggggK
    KDDDDDDDDDDDDDDK
    KDBDDDDDDDDDDBDK
    KDDDDDDDDDDDDDDK
    KDDDDDDDDDDDDDDK
    KDBDDDDDDDDDDBDK
    KNNNNNNNNNNNNNNK
    KssssssssssssssK
    KGGGGGGGGGGGGGGK
    KKKKKKKKKKKKKKKK
    KgKNNNNNNNsNNsgK
    KgKNNNNNNNssssgK
    KgKPRRRRRRsRRsgK
    KgKRRRRRRRsRRsgK
    KgKRRRRRRRssssgK
    KgKRRRRRRRsRRsgK
    KgKrrrrrrrsrrsgK
    KgKKKKKKKKssssgK
    KgK......KsKKsgK
    KKK......KKKKKKK`,
    0,
    5,
  )
  if (v === 1) img.recolor({ D: 'E', B: 'e', R: 'V', r: 'N', P: 'M' })
}

/** A wardrobe for people who are never off duty for long. */
export const locker: PropArt = (img, j, v, f) => {
  wardrobe(img, j, v, f)
  img.recolor({ p: 's', o: 'g', w: 'G', n: 'N' })
  if (v === 1) {
    img.art('RR.\nRRR\n.R.', 3, 13)
    img.art('YYY\nYOY\nYYY', 10, 14)
  } else img.art('bbb\nbWb\neee', 10, 13)
}

const SHIFTS: readonly Color[] = ['R', 'Y', 'e', 'B', 'O', 'V', 'Y', 'R', 'B']

/** Who works when. Everybody, always. */
export const rota: PropArt = img => {
  img.rect(0, 11, 16, 16, 'K')
  img.rect(1, 12, 14, 14, 's')
  img.rect(2, 13, 12, 12, 'W')
  img.rect(2, 13, 12, 2, 'N')
  for (const [i, color] of SHIFTS.entries()) {
    const y = 16 + Math.floor(i / 3) * 3
    if (i % 3 === 0) img.rect(2, y, 3, 1, 'G')
    img.rect(6 + (i % 3) * 3, y, 2, 2, color)
  }
  for (const x of [3, 11]) {
    img.rect(x - 1, 27, 3, 4, 'K')
    img.rect(x, 27, 1, 4, 'g')
    img.rect(x - 1, 31, 3, 1, 'K')
  }
}

/** What goes round in the window, in two positions. */
const WASH = [
  `
  .PP.
  PPbb
  bBBY
  .YY.`,
  `
  .bb.
  YBbP
  YYBP
  .bP.`,
]

export const washer: PropArt = (img, join, _v, f) => {
  const l = join & W ? 0 : 1
  const w = (join & E ? 16 : 15) - l
  img.rect(0, 9, 16, 23, 'K')
  img.rect(l, 10, w, 5, 's')
  img.rect(l, 10, w, 1, 'W')
  img.rect(l, 15, w, 16, 'W')
  img.rect(l, 30, w, 1, 's')
  img.rect(l, 18, w, 1, 's')
  img.rect(3, 16, 4, 1, 'G')
  img.set(10, 16, 'R')
  img.set(12, 16, f ? 'l' : 'e')
  img.ellipse(7.5, 24, 5, 5, 'K')
  img.ellipse(7.5, 24, 4, 4, 'g')
  img.ellipse(7.5, 24, 2.9, 2.9, 'B')
  img.art(WASH[f]!, 6, 22)
  img.art('W.\n.W', 5, 21)
}

export const cart: PropArt = (img, _j, v) => {
  img.art(
    `
    .....KKKKKK.....
    ..KKKWWWWWWKK...
    .KWWWWsWWWWWWKK.
    .KWWsWWWWWsWWWWK
    KWWWWWWsWWWWWsWK
    KKKKKKKKKKKKKKKK
    KbbbbbbbbbbbbbbK
    KBBBBBBBBBBBBBBK
    .KBBBBBBBBBBBBK.
    .KBWBBWBBWBBWBK.
    .KBBBBBBBBBBBBK.
    .KDDDDDDDDDDDDK.
    ..KDDDDDDDDDDK..
    ..KKKKKKKKKKKK..
    ..KgK......KgK..
    ..KKK......KKK..`,
    0,
    16,
  )
  if (v === 1) img.recolor({ W: 'c', s: 'p', B: 'e', b: 'l', D: 'E' })
}

/** What lies on the shelves, from the top one down. */
const STORES: readonly (readonly string[])[] = [
  [
    'KKKKKK.KKKKK\nKooooK.KpppK\nKowwoK.KpnpK\nKooooK.KpppK',
    'KKKKKKKKKK..\nKpppppKooK..\nKpnnppKowK..\nKpppppKooK..',
    '.KKKKKKKKKK.\n.KooooooooK.\n.KowwwwwwoK.\n.KooooooooK.',
  ],
  [
    'KKKKKKKKKKKK\nKRRKYYKeeKRK\nKWWKWWKWWKWK\nKRRKYYKeeKRK',
    'KKKKKKKKKKKK\nKeeKRRKYYKeK\nKWWKWWKWWKWK\nKeeKRRKYYKeK',
    'KKKKKKKKKKKK\nKYYKeeKRRKYK\nKWWKWWKWWKWK\nKYYKeeKRRKYK',
  ],
  [
    'KKKKKKKKKKKK\nKWWKWWKWWKWK\nKWsKWsKWsKWK\nKWWKWWKWWKWK',
    '.KKKKKKKKK..\n.KWWKWWKWWK.\n.KWsKWsKWsK.\n.KWWKWWKWWK.',
    'KKKKKKKKKKKK\nKWWKWWKWWKWK\nKWsKWsKWsKWK\nKWWKWWKWWKWK',
  ],
]

export const shelf: PropArt = (img, join, v) => {
  const l = join & W ? 0 : 1
  const w = (join & E ? 16 : 15) - l
  img.rect(0, 6, 16, 26, 'K')
  img.rect(l, 7, w, 2, 's')
  img.rect(l, 9, w, 22, 'N')
  for (const [n, goods] of STORES[v]!.entries()) {
    const y = 16 + n * 7
    img.art(goods, 2, y - 4)
    img.rect(l, y, w, 1, 's')
    img.rect(l, y + 1, w, 1, 'G')
  }
}
