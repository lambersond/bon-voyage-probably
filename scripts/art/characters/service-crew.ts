import type { Look } from './types'

export const cook: Look = {
  skin: '2',
  shade: '3',
  hair: 'n',
  shirt: 'W',
  shirtShade: 's',
  sleeve: 'long',
  legs: 'G',
  legShade: 'N',
  shoes: 'K',
  wide: true,
  shape: (img, v, y) => {
    img.rect(4, y - 2, 8, 2, 'W')
    img.rect(4, y, 8, 1, 's')
    img.rect(3, y - 5, 10, 3, 'W')
    if (v === 'front') {
      img.rect(6, y + 7, 4, 1, 'R')
    }
  },
  detail: (img, v, y) => {
    img.set(6, y - 3, 's')
    img.set(9, y - 3, 's')
    img.set(6, y - 4, 's')
    img.set(9, y - 4, 's')
    if (v === 'front') {
      img.rect(5, y + 5, 6, 1, 'n')
      img.set(4, y + 6, 'K')
      img.rect(5, y + 7, 6, 1, 'R')
      img.set(7, y + 8, 'R')
      for (const dy of [9, 11]) {
        img.set(6, y + dy, 'g')
        img.set(9, y + dy, 'g')
      }
    }
    if (v === 'side') {
      img.rect(3, y + 5, 3, 1, 'n')
      img.rect(5, y + 7, 4, 1, 'R')
    }
    if (v === 'back') img.rect(5, y + 7, 6, 1, 'R')
    if (v !== 'side') for (const x of [4, 6, 9, 11]) img.set(x, 19, 'W')
  },
}

export const bartender: Look = {
  skin: '1',
  shade: '2',
  hair: 'K',
  shirt: 'W',
  shirtShade: 's',
  sleeve: 'long',
  legs: 'K',
  legShade: 'K',
  shoes: 'K',
  tall: 1,
  shape: (img, v, y) => {
    if (v === 'front') {
      img.rect(5, y + 7, 6, 6, 'E')
      img.rect(12, y + 6, 2, 1, 'Y')
      img.rect(12, y + 7, 2, 3, 'O')
      img.rect(11, y + 5, 4, 1, 'Y')
    }
    if (v === 'back') img.rect(5, y + 7, 6, 6, 'E')
    if (v === 'side') {
      img.rect(5, y + 7, 6, 6, 'E')
      img.rect(3, y + 9, 2, 3, 'O')
      img.rect(2, y + 8, 4, 1, 'Y')
      img.rect(5, y + 10, 4, 2, 'W')
    }
  },
  detail: (img, v, y) => {
    if (v === 'front') {
      img.rect(7, y + 7, 2, 3, 'W')
      img.art('RRRR', 6, y + 7)
      img.set(7, y + 10, 'Y')
      img.set(7, y + 12, 'Y')
      img.rect(7, y + 5, 2, 1, 'r')
      img.set(12, y + 4, 'R')
      img.rect(5, y + 8, 1, 5, 'K')
      img.rect(10, y + 8, 1, 5, 'K')
      img.set(7, y, 'g')
      img.set(8, y, 'g')
    } else if (v === 'back') {
      img.rect(5, y + 8, 1, 5, 'K')
      img.rect(10, y + 8, 1, 5, 'K')
      img.rect(7, y + 10, 2, 1, 'K')
    } else {
      img.rect(10, y + 7, 1, 6, 'K')
    }
  },
}

export const steward: Look = {
  skin: '2',
  shade: '3',
  hair: 'n',
  shirt: 'R',
  shirtShade: 'r',
  sleeve: 'long',
  legs: 'N',
  legShade: 'K',
  shoes: 'K',
  shape: (img, v, y) => {
    img.rect(5, y - 3, 6, 2, 'R')
    img.rect(5, y - 1, 6, 1, 'Y')
    if (v === 'front') img.rect(1, y + 9, 5, 5, 'W')
    if (v === 'side') img.rect(2, y + 9, 5, 5, 'W')
  },
  detail: (img, v, y) => {
    img.set(6, y - 3, 'P')
    if (v === 'front') {
      img.rect(4, y + 1, 1, 5, 'Y')
      img.rect(6, y + 7, 4, 1, 'Y')
      img.set(7, y + 9, 'Y')
      img.set(9, y + 9, 'Y')
      img.set(7, y + 11, 'Y')
      img.set(9, y + 11, 'Y')
      img.rect(1, y + 11, 5, 1, 's')
      img.rect(1, y + 13, 5, 1, 's')
      img.rect(11, y + 10, 2, 1, 'Y')
    }
    if (v === 'side') {
      img.rect(5, y + 7, 5, 1, 'Y')
      img.rect(2, y + 11, 5, 1, 's')
      img.rect(2, y + 13, 5, 1, 's')
    }
    if (v === 'back') {
      img.rect(5, y + 7, 6, 1, 'Y')
      img.rect(3, y + 10, 2, 1, 'Y')
      img.rect(11, y + 10, 2, 1, 'Y')
    }
  },
}

export const clerk: Look = {
  skin: '3',
  shade: '4',
  hair: 's',
  shirt: 'l',
  shirtShade: 'e',
  sleeve: 'short',
  legs: 'M',
  legShade: 'r',
  shoes: 'W',
  coat: 'M',
  coatShade: 'r',
  shape: (img, v, y) => {
    // A bun on top, and an apron with a pocket.
    img.ellipse(v === 'side' ? 9.5 : 7.5, y - 2.5, 2.2, 1.8, 's')
    if (v === 'front') img.rect(5, y + 8, 6, 8, 'M')
    if (v === 'side') img.rect(5, y + 8, 3, 8, 'M')
  },
  detail: (img, v, y) => {
    img.set(v === 'side' ? 9 : 7, y - 3, 'W')
    if (v === 'front') {
      img.rect(5, y + 7, 1, 2, 'M')
      img.rect(10, y + 7, 1, 2, 'M')
      img.rect(6, y + 11, 4, 2, 'P')
      img.set(8, y + 11, 'Y')
      img.rect(5, y + 3, 3, 2, 'W')
      img.rect(8, y + 3, 3, 2, 'W')
      img.set(6, y + 4, 'K')
      img.set(9, y + 4, 'K')
      img.rect(7, y + 3, 2, 1, 'R')
      img.set(5, y + 3, 'R')
      img.set(10, y + 3, 'R')
    }
    if (v === 'side') {
      img.rect(4, y + 3, 3, 1, 'R')
      img.rect(5, y + 11, 2, 2, 'P')
    }
    if (v === 'back') {
      img.rect(5, y + 10, 6, 1, 'M')
      img.rect(7, y + 10, 2, 3, 'M')
    }
  },
}

export const musician: Look = {
  skin: '2',
  shade: '3',
  hair: 'w',
  shirt: 'V',
  shirtShade: 'N',
  sleeve: 'long',
  legs: 'V',
  legShade: 'N',
  shoes: 'W',
  shape: (img, v, y) => {
    for (const [cx, cy] of [
      [4, 0],
      [7.5, -2],
      [11, 0],
      [3.5, 3],
      [11.5, 3],
    ] as const)
      if (v !== 'side' || cx > 4) img.ellipse(cx, y + cy, 2.4, 2.4, 'w')
    if (v !== 'back') img.rect(5, y + 2, 6, 4, '2')
    if (v === 'side') {
      img.rect(4, y + 1, 5, 5, '2')
      img.ellipse(5, y - 0.5, 2.2, 1.8, 'w')
      img.rect(0, y + 8, 7, 1, 'Y')
      img.rect(0, y + 7, 1, 3, 'Y')
      img.rect(3, y + 9, 3, 2, 'Y')
    }
    if (v === 'front') {
      img.rect(3, y + 9, 9, 1, 'Y')
      img.rect(5, y + 10, 4, 1, 'Y')
      img.rect(12, y + 8, 1, 3, 'Y')
      img.rect(13, y + 7, 1, 5, 'Y')
    }
  },
  detail: (img, v, y) => {
    for (const [x, dy] of [
      [6, -3],
      [7, -3],
      [3, -1],
      [10, -1],
    ] as const)
      if (img.get(x, y + dy) === 'w') img.set(x, y + dy, 'o')
    if (v === 'front') {
      img.rect(7, y + 7, 2, 1, 'P')
      img.rect(4, y + 10, 1, 1, 'K')
      img.rect(5, y + 11, 4, 1, 'O')
      img.set(6, y + 9, 'O')
      img.set(8, y + 9, 'O')
    }
    if (v === 'side') {
      img.rect(3, y + 10, 3, 1, 'O')
    }
    if (v === 'back')
      for (const [x, dy] of [
        [6, 8],
        [9, 9],
        [7, 11],
      ] as const)
        img.set(x, y + dy, 'P')
  },
}
