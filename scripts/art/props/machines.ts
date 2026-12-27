import { block } from './block'
import { JOIN, type Color } from '@/game/atlas'
import type { Img } from '../img'
import type { PropArt } from './types'

const { N, E, S, W } = JOIN

/** A dial, with its needle in one of two places. */
const dial = (img: Img, x: number, y: number, isUp: boolean) => {
  img.ellipse(x + 2.5, y + 2.5, 3, 3, 'K')
  img.ellipse(x + 2.5, y + 2.5, 2, 2, 'W')
  img.art(isUp ? '.R.\n.R.\n.K.' : '..R\n.R.\n.K.', x + 1, y + 1)
}

/** One of the big ones, of as many tiles as it takes. */
export const engine: PropArt = (img, join, _v, f) => {
  block(img, join, {
    top: 'e',
    lite: 'l',
    front: 'E',
    dark: 'K',
    rise: 7,
    face: 11,
  })
  const l = join & W ? 0 : 1
  const w = (join & E ? 16 : 15) - l
  if (join & N) img.rect(l, 12, w, 1, 'E')
  else {
    // A cylinder that goes up and down.
    const y = 10 + f
    img.rect(3, y, 10, 9 - f, 'K')
    img.rect(4, y + 1, 8, 2, 'W')
    img.rect(4, y + 3, 8, 5 - f, 's')
    img.rect(10, y + 1, 2, 7 - f, 'g')
    img.rect(3, 18, 10, 1, 'E')
  }
  if (join & S) img.rect(l, 27, w, 1, 'E')
  else {
    img.rect(l, 22, w, 1, 'e')
    dial(img, 2, 23, f === 0)
    img.rect(9, 24, 5, 4, 'K')
    img.rect(10, 25, 1, 2, f ? 'Y' : 'O')
    img.rect(12, 25, 1, 2, f ? 'O' : 'Y')
  }
}

const FLAMES = [
  `
  ..O....O..
  .OYO..OYO.
  OYYYOOYYYO
  YYcYYYYcYY`,
  `
  ....O...O.
  O..OYO.OY.
  YOOYYYOYYO
  YYYYcYYYcY`,
]

export const boiler: PropArt = (img, _j, _v, f) => {
  img.rect(5, 0, 6, 8, 'K')
  img.rect(6, 0, 4, 8, 'g')
  img.rect(6, 0, 1, 8, 's')
  img.rect(4, 4, 8, 2, 'K')
  img.ellipse(7.5, 10, 7.5, 4, 'K')
  img.rect(0, 10, 16, 21, 'K')
  img.ellipse(7.5, 10, 6.5, 3, 'p')
  img.rect(1, 10, 14, 20, 'o')
  img.rect(2, 9, 2, 21, 'p')
  img.rect(12, 10, 3, 20, 'w')
  for (const y of [11, 19]) {
    img.rect(1, y, 14, 1, 'n')
    for (const x of [2, 6, 10, 14]) img.set(x, y, 'Y')
  }
  dial(img, 5, 12, f === 0)
  img.rect(2, 21, 12, 8, 'K')
  img.rect(3, 22, 10, 6, 'r')
  img.art(FLAMES[f]!, 3, 24)
  img.rect(3, 22, 10, 1, 'n')
  img.rect(1, 30, 14, 1, 'n')
  img.rect(0, 31, 16, 1, 'K')
}

export const pump: PropArt = (img, _j, _v, f) => {
  // The pipe that it sits in.
  img.rect(0, 20, 16, 8, 'K')
  img.rect(0, 21, 16, 6, 'g')
  img.rect(0, 22, 16, 1, 'W')
  img.rect(0, 25, 16, 2, 'G')
  // The casing, with something in it that turns.
  img.ellipse(7.5, 23.5, 6.5, 7, 'K')
  img.ellipse(7.5, 23.5, 5.5, 6, 'B')
  img.ellipse(7, 22.5, 3.8, 4, 'b')
  img.ellipse(7.5, 23.5, 2.6, 2.6, 'K')
  img.art(f ? 'W..\n.W.\n..W' : '..W\n.W.\nW..', 6, 22)
  img.rect(2, 30, 11, 2, 'K')
  img.rect(3, 30, 9, 1, 'D')
  // The wheel on top.
  img.rect(6, 13, 4, 5, 'K')
  img.rect(7, 13, 2, 5, 's')
  img.ellipse(7.5, 11, 6.5, 3.6, 'K')
  img.ellipse(7.5, 11, 5.5, 2.6, 'R')
  img.ellipse(7.5, 11, 3.4, 1.4, 'K')
  img.rect(7, 9, 2, 5, 'R')
  img.rect(3, 9, 3, 1, 'P')
}

/** A desk of dials and levers. */
export const controls: PropArt = (img, join, _v, f) => {
  block(img, join, {
    top: 's',
    lite: 'W',
    front: 'G',
    dark: 'N',
    rise: 6,
    face: 8,
  })
  dial(img, 2, 11, f === 0)
  dial(img, 8, 11, f === 1)
  for (const [i, color] of (['R', 'e', 'Y'] as const).entries()) {
    const x = 3 + i * 4
    img.rect(x, 18, 1, 4, 'K')
    img.rect(x - 1, 17 + ((i + f) % 2), 3, 2, 'K')
    img.set(x, 17 + ((i + f) % 2), color)
  }
  for (const [i, x] of [3, 6, 9, 12].entries()) {
    img.rect(x, 26, 2, 2, 'K')
    img.set(x, 26, (i + f) % 2 ? 'l' : 'E')
  }
}

export const workbench: PropArt = (img, join, v) => {
  block(img, join, {
    top: 'o',
    lite: 'p',
    front: 'w',
    dark: 'n',
    rise: 4,
    face: 9,
  })
  if (v === 0) {
    // A vise, and a wrench beside it.
    img.art(
      `
      KKKKKKK
      KBKKKBK
      KBKKKBK
      KBBBBBK
      KKKDKKK
      .KDDDK.
      .KKKKK.`,
      2,
      11,
    )
    img.art('K.K.\nKsK.\n.KsK\n.KsK\nKsK.\nK.K.', 10, 13)
  } else {
    // A hammer, some bolts and an oil can.
    img.art('KKKKK\nKgggK\nKKoKK\n.KoK.\n.KoK.\n.KoK.\n.KKK.', 2, 12)
    img.art('..KK..\n.KRK..\nKRRRKK\nKRPRRK\nKRRRK.\nKKKKK.', 8, 11)
    for (const [x, y] of [
      [8, 18],
      [11, 19],
      [13, 18],
    ] as const)
      img.set(x, y, 'G')
  }
  if (!(join & S)) {
    img.rect(3, 24, 4, 3, 'n')
    img.rect(9, 24, 4, 3, 'n')
    img.rect(4, 25, 2, 1, 'Y')
    img.rect(10, 25, 2, 1, 'Y')
  }
}

/** Top, light side, body and dark side of a drum, by variant. */
const DRUMS: readonly (readonly [Color, Color, Color, Color])[] = [
  ['b', 'b', 'B', 'D'],
  ['O', 'O', 'R', 'r'],
]

export const barrel: PropArt = (img, _j, v) => {
  const [top, lite, body, dark] = DRUMS[v]!
  img.ellipse(7.5, 28.5, 6.5, 3, 'K')
  img.rect(1, 14, 14, 15, 'K')
  img.ellipse(7.5, 14, 6.5, 3.5, 'K')
  img.ellipse(7.5, 28, 5.5, 2.6, body)
  img.rect(2, 15, 12, 13, body)
  img.rect(3, 16, 1, 13, lite)
  img.rect(12, 15, 2, 13, dark)
  img.ellipse(7.5, 14, 5.5, 2.5, top)
  img.rect(9, 13, 2, 1, 'K')
  for (const y of [19, 25]) {
    img.rect(2, y, 12, 1, 'K')
    img.rect(3, y + 1, 9, 1, lite)
  }
  img.art('.Y.\nYYY\nYYY', 6, 21)
}
