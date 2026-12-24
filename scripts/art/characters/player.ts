import type { Look } from './types'

export const player: Look = {
  skin: '1',
  shade: '2',
  hair: 'w',
  shirt: 'M',
  shirtShade: 'V',
  sleeve: 'short',
  legs: 'W',
  legShade: 's',
  shoes: 'w',
  shorts: true,
  shape: (img, _v, y) => {
    img.rect(2, y, 12, 1, 'Y')
    img.rect(1, y + 1, 14, 1, 'O')
    img.rect(4, y - 1, 8, 1, 'R')
    img.rect(4, y - 3, 8, 2, 'Y')
    img.rect(5, y - 4, 6, 1, 'Y')
  },
  detail: (img, v, y) => {
    img.rect(5, y - 3, 2, 1, 'W')
    if (v === 'side') {
      img.set(5, y + 8, 'Y')
      img.set(9, y + 8, 'a')
      img.set(6, y + 10, 'a')
      img.set(9, y + 11, 'Y')
      return
    }
    for (const [x, dy, c] of [
      [6, 8, 'Y'],
      [9, 7, 'a'],
      [8, 10, 'Y'],
      [6, 11, 'a'],
      [3, 7, 'Y'],
      [12, 8, 'Y'],
    ] as const)
      img.set(x, y + dy, c)
  },
}
