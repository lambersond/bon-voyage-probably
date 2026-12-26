import type { Img } from '../img'
import type { Guest, Top } from './types'

const curls: Top = (img, x, y) => {
  img.ellipse(x, y - 14, 17, 11, 'K')
  img.ellipse(x, y - 14, 16, 10, 'R')
  img.ellipse(x, y - 22, 10, 6, 'R')
  for (const row of [-20, -15, -10])
    img.line(x - 11, y + row, x + 9, y + row - 4, 'r')
  img.rect(x - 2, y - 26, 5, 3, 'O')
}

const sideburns: Top = (img, x, y) => {
  img.rect(x - 9, y - 15, 5, 3, 'W')
  for (const side of [-1, 1]) img.ellipse(x + side * 16, y - 3, 2, 6, 'n')
}

const towel: Top = (img, x, y) => {
  img.ellipse(x, y - 15, 18, 10, 'K')
  img.ellipse(x, y - 15, 17, 9, 'P')
  img.ellipse(x + 4, y - 23, 10, 6, 'K')
  img.ellipse(x + 4, y - 23, 9, 5, 'P')
  for (const dx of [-10, -3, 4])
    img.line(x + dx, y - 9, x + dx + 9, y - 21, 'M')
}

const nightcap: Top = (img, x, y) => {
  img.ellipse(x + 2, y - 15, 17, 11, 'K')
  img.ellipse(x + 2, y - 15, 16, 10, 'D')
  img.ellipse(x + 18, y - 12, 7, 7, 'K')
  img.ellipse(x + 17, y - 12, 7, 6, 'D')
  img.ellipse(x + 21, y - 4, 4, 4, 'K')
  img.ellipse(x + 21, y - 4, 3, 3, 'Y')
  img.rect(x - 17, y - 13, 32, 6, 'K')
  img.rect(x - 16, y - 12, 30, 4, 'W')
  img.rect(x - 8, y - 20, 2, 2, 'i')
  img.rect(x + 2, y - 22, 2, 2, 'i')
  img.rect(x + 11, y - 17, 2, 2, 'i')
}

export const GUESTS: readonly Guest[] = [
  { x: 28, y: 78, top: curls, side: -1, lunch: -6 },
  { x: 70, y: 76, top: sideburns, side: 1, lunch: 3 },
  { x: 170, y: 76, top: towel, side: -1, lunch: 5 },
  { x: 211, y: 78, top: nightcap, side: 1, lunch: -2 },
]

/** Shut, like after a good meal. */
const shutEye = (img: Img, x: number, y: number) => {
  img.rect(x - 4, y + 1, 2, 2, 'K')
  img.rect(x - 3, y - 1, 7, 2, 'K')
  img.rect(x + 3, y + 1, 2, 2, 'K')
}

/** From ear to ear. */
const smile = (img: Img, x: number, y: number, lunch: number) => {
  img.poly(
    [
      [x - 11, y],
      [x + 11, y],
      [x + 7, y + 8],
      [x - 7, y + 8],
    ],
    'K',
  )
  img.rect(x - 9, y + 1, 19, 3, 'W')
  img.rect(x - 7, y + 4, 15, 2, 'n')
  img.rect(x - 4, y + 5, 9, 2, 'P')
  img.rect(x + lunch, y + 2, 2, 2, 'O')
  for (const side of [-1, 1]) img.rect(x + side * 12, y - 1, 1, 2, 'K')
}

const thumbUp = (img: Img, x: number, y: number, side: -1 | 1) => {
  const left = side < 0 ? x : x + 7
  img.rect(left - 1, y - 8, 6, 10, 'K')
  img.rect(x - 1, y - 1, 14, 13, 'K')
  img.rect(left, y - 7, 4, 9, 'l')
  img.rect(x, y, 12, 11, 'l')
  for (const row of [2, 5, 8])
    img.rect(side < 0 ? x + 5 : x, y + row, 7, 1, 'e')
}

export const drawGuest = (img: Img, { x, y, top, side, lunch }: Guest) => {
  for (const ear of [-1, 1]) img.ellipse(x + ear * 18, y + 2, 4, 5, 'K')
  img.ellipse(x, y, 19, 20, 'K')
  for (const ear of [-1, 1]) img.ellipse(x + ear * 18, y + 2, 3, 4, 'e')
  img.ellipse(x, y, 18, 19, 'e')
  img.ellipse(x - 2, y - 1, 16, 18, 'l')
  top(img, x, y)
  for (const eye of [-7, 7]) shutEye(img, x + eye, y - 1)
  smile(img, x, y + 6, lunch)
  thumbUp(img, side < 0 ? x - 25 : x + 13, y + 9, side)
}
