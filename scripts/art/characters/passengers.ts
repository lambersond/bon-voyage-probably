import type { Look } from './types'

export const passengerA: Look = {
  skin: '3',
  shade: '4',
  hair: 'R',
  shirt: 'Y',
  shirtShade: 'O',
  sleeve: 'short',
  legs: 'Y',
  legShade: 'O',
  shoes: 'R',
  shorts: true,
  coat: 'Y',
  coatShade: 'O',
  noEyes: true,
  shape: (img, v, y) => {
    const cx = v === 'side' ? 8.5 : 7.5
    img.ellipse(cx, y - 1.5, 4.6, 3.9, 'R')
    img.ellipse(cx, y - 4, 2.6, 1.8, 'R')
    if (v === 'back') {
      img.rect(4, y, 8, 6, 'R')
      img.rect(5, y + 6, 6, 1, 'R')
    }
    if (v === 'front') {
      img.rect(5, y + 1, 6, 2, '3')
      img.rect(3, y + 2, 1, 4, 'R')
      img.rect(12, y + 2, 1, 4, 'R')
    }
    if (v === 'side') {
      img.rect(4, y + 1, 4, 2, '3')
      img.rect(9, y + 2, 4, 4, 'R')
    }
  },
  detail: (img, v, y) => {
    const d = v === 'side' ? 1 : 0
    img.line(4 + d, y, 11 + d, y - 2, 'r')
    img.line(4 + d, y - 2, 10 + d, y - 4, 'r')
    img.rect(6 + d, y - 5, 2, 1, 'O')
    if (v === 'front') {
      img.rect(4, y + 3, 3, 2, 'W')
      img.rect(9, y + 3, 3, 2, 'W')
      img.rect(5, y + 3, 2, 2, 'N')
      img.rect(9, y + 3, 2, 2, 'N')
      img.rect(7, y + 3, 2, 1, 'W')
      img.rect(7, y + 6, 2, 1, 'R')
      img.set(3, y + 6, 'W')
      img.set(12, y + 6, 'W')
    }
    if (v === 'side') {
      img.rect(3, y + 3, 3, 2, 'N')
      img.rect(5, y + 3, 3, 1, 'W')
      img.set(3, y + 6, 'R')
    }
    for (const [x, dy] of [
      [6, 9],
      [9, 11],
      [6, 13],
    ] as const)
      img.set(x, y + dy, 'W')
  },
}

export const passengerB: Look = {
  skin: '1',
  shade: 'P',
  shirt: '1',
  shirtShade: '2',
  sleeve: 'short',
  legs: 'B',
  legShade: 'D',
  shoes: 'l',
  shorts: true,
  wide: true,
  shape: (img, v, y) => {
    if (v === 'side') {
      img.rect(10, y + 2, 2, 3, 'n')
      img.rect(3, y + 11, 11, 3, 'Y')
      img.rect(0, y + 8, 3, 4, 'Y')
      img.rect(3, y + 10, 2, 2, 'Y')
    } else {
      img.rect(3, y + 2, 1, 3, 'n')
      img.rect(12, y + 2, 1, 3, 'n')
      if (v === 'back') img.rect(4, y + 2, 8, 3, 'n')
      img.rect(2, y + 11, 12, 3, 'Y')
      img.rect(1, y + 11, 14, 2, 'Y')
    }
  },
  detail: (img, v, y) => {
    img.rect(5, y, 2, 1, 'W')
    if (v === 'side') {
      img.rect(3, y + 13, 11, 1, 'O')
      img.set(1, y + 9, 'K')
      img.rect(0, y + 10, 2, 1, 'O')
      img.rect(3, y + 5, 4, 1, 'n')
      img.rect(3, y + 4, 1, 1, 'R')
      img.rect(6, y + 7, 5, 2, 'P')
      img.rect(7, y + 8, 2, 2, 'R')
      return
    }
    img.rect(2, y + 13, 12, 1, 'O')
    img.rect(2, y + 7, 12, 1, 'P')
    img.rect(2, y + 8, 2, 2, 'P')
    img.rect(12, y + 8, 2, 2, 'P')
    img.rect(5, y + 8, 6, 1, 'P')
    if (v === 'front') {
      img.rect(7, y + 4, 2, 1, 'P')
      img.rect(5, y + 5, 6, 1, 'n')
      img.rect(6, y + 10, 4, 3, 'Y')
      img.rect(6, y + 9, 4, 1, 'K')
      img.set(6, y + 11, 'K')
      img.set(9, y + 11, 'K')
      img.rect(7, y + 12, 2, 1, 'O')
      img.rect(5, y + 10, 1, 3, 'K')
      img.rect(10, y + 10, 1, 3, 'K')
      img.rect(6, y + 13, 4, 1, 'K')
    }
  },
}

export const passengerC: Look = {
  skin: '2',
  shade: '3',
  hair: 'K',
  shirt: 't',
  shirtShade: 'T',
  sleeve: 'short',
  legs: 'o',
  legShade: 'w',
  shoes: 'W',
  shorts: true,
  tall: -1,
  shape: (img, v, y) => {
    img.rect(4, y - 2, 8, 2, 'l')
    img.rect(3, y, 10, 1, 'l')
    img.rect(2, y + 1, 12, 1, 'e')
    if (v === 'back') img.rect(4, y + 7, 8, 7, 'O')
    if (v === 'side') img.rect(10, y + 7, 4, 7, 'O')
    if (v === 'front') {
      img.rect(6, y + 9, 5, 3, 'G')
    }
    if (v === 'side') img.rect(3, y + 9, 3, 3, 'G')
  },
  detail: (img, v, y) => {
    if (v === 'front') {
      img.rect(5, y + 7, 1, 4, 'O')
      img.rect(10, y + 7, 1, 2, 'O')
      img.rect(6, y + 9, 5, 3, 'G')
      img.rect(6, y + 8, 5, 1, 'K')
      img.rect(6, y + 12, 5, 1, 'K')
      img.rect(8, y + 10, 2, 2, 'b')
      img.set(8, y + 10, 'W')
      img.set(6, y + 9, 'R')
    }
    if (v === 'side') img.rect(10, y + 11, 4, 1, 'Y')
    if (v === 'back') {
      img.rect(5, y + 10, 6, 1, 'Y')
      img.rect(7, y + 11, 2, 1, 'n')
      img.rect(5, y + 7, 6, 1, 'R')
    }
  },
}

export const passengerD: Look = {
  skin: '4',
  shade: 'n',
  shirt: 'P',
  shirtShade: 'M',
  sleeve: 'long',
  legs: 'P',
  legShade: 'M',
  shoes: 'W',
  coat: 'P',
  coatShade: 'M',
  noEyes: true,
  shape: (img, v, y) => {
    img.rect(4, y, 8, 2, 'a')
    img.rect(3, y - 2, 10, 2, 'a')
    img.rect(4, y - 3, 8, 1, 'a')
    if (v === 'front') img.rect(6, y - 5, 4, 2, 'a')
    if (v === 'back') {
      img.rect(4, y + 2, 8, 2, 'a')
      img.rect(6, y + 4, 4, 2, 'a')
    }
    if (v === 'side') {
      img.rect(3, y - 4, 4, 2, 'a')
      img.rect(9, y + 1, 4, 3, 'a')
    }
  },
  detail: (img, v, y) => {
    if (v === 'front') {
      img.line(4, y - 1, 7, y - 3, 'T')
      img.line(11, y - 1, 8, y - 3, 'T')
      img.rect(5, y + 1, 6, 1, 't')
      img.rect(5, y + 3, 2, 2, 'l')
      img.rect(9, y + 3, 2, 2, 'l')
      img.set(5, y + 4, 'e')
      img.set(10, y + 4, 'e')
      img.rect(7, y + 6, 2, 1, 'P')
      img.rect(6, y + 7, 4, 1, 'W')
      img.rect(7, y + 8, 2, 1, 'W')
      img.rect(8, y + 12, 1, 3, 'W')
    } else {
      img.line(4, y - 1, 9, y - 3, 'T')
      img.line(7, y + 1, 12, y - 1, 'T')
    }
    if (v === 'side') img.rect(3, y + 3, 2, 2, 'l')
    img.rect(5, y + 11, 6, 1, 'W')
  },
}

export const cabinMate: Look = {
  skin: 'c',
  shade: 'l',
  hair: 'o',
  shirt: 'b',
  shirtShade: 'B',
  sleeve: 'long',
  legs: 'b',
  legShade: 'B',
  shoes: 'w',
  shape: (img, v, y) => {
    img.rect(4, y - 1, 8, 2, 'W')
    img.rect(5, y - 3, 7, 2, 'N')
    img.rect(7, y - 5, 5, 2, 'N')
    img.rect(11, y - 4, 2, 3, 'N')
    img.rect(12, y - 2, 2, 5, 'N')
    img.rect(12, y + 3, 3, 3, 'Y')
  },
  detail: (img, v, y) => {
    img.rect(6, y - 3, 2, 1, 'B')
    img.rect(9, y - 5, 2, 1, 'B')
    img.rect(10, y - 2, 2, 1, 'B')
    img.set(13, y, 'B')
    img.set(13, y + 4, 'W')
    if (v === 'front') {
      img.rect(5, y + 3, 6, 2, 'c')
      img.rect(5, y + 4, 2, 1, 'K')
      img.rect(9, y + 4, 2, 1, 'K')
      img.rect(5, y + 5, 2, 1, 'l')
      img.rect(9, y + 5, 2, 1, 'l')
      img.rect(7, y + 6, 2, 1, 'e')
    }
    if (v === 'side') {
      img.set(3, y + 5, 'l')
      for (let yy = y + 7; yy < 22; yy++)
        if (img.get(6, yy) === 'b') img.set(6, yy, 'W')
    } else {
      for (const x of [6, 9])
        for (let yy = y + 7; yy < 22; yy++)
          if (img.get(x, yy) === 'b') img.set(x, yy, 'W')
      img.rect(3, y + 8, 2, 1, 'W')
      img.rect(11, y + 8, 2, 1, 'W')
    }
  },
}
