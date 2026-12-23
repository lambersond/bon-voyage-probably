import { peakedCap } from './peaked-cap'
import type { Look } from './types'

export const captain: Look = {
  skin: '1',
  shade: '2',
  hair: 's',
  shirt: 'N',
  shirtShade: 'K',
  sleeve: 'long',
  legs: 'N',
  legShade: 'K',
  shoes: 'K',
  wide: true,
  tall: 1,
  shape: (img, v, y, f) => {
    peakedCap('W', 's', 4)(img, v, y, f)
    if (v === 'front') {
      img.rect(4, y + 5, 8, 2, 'W')
      img.rect(5, y + 7, 6, 1, 'W')
      img.rect(6, y + 8, 4, 1, 's')
    }
    if (v === 'side') {
      img.rect(3, y + 5, 6, 2, 'W')
      img.rect(4, y + 7, 4, 1, 'W')
    }
  },
  detail: (img, v, y) => {
    if (v === 'side') {
      img.set(4, y - 1, 'Y')
      img.rect(6, y + 7, 3, 1, 'Y')
      img.set(5, y + 10, 'Y')
      return
    }
    img.rect(2, y + 7, 2, 1, 'Y')
    img.rect(12, y + 7, 2, 1, 'Y')
    img.rect(2, y + 10, 2, 1, 'Y')
    img.rect(12, y + 10, 2, 1, 'Y')
    if (v === 'front') {
      img.rect(7, y - 2, 2, 2, 'Y')
      img.rect(7, y + 5, 2, 1, 'r')
      for (const dy of [9, 11]) {
        img.set(6, y + dy, 'Y')
        img.set(9, y + dy, 'Y')
      }
    }
  },
}

export const officer: Look = {
  skin: '3',
  shade: '4',
  hair: 'K',
  shirt: 'W',
  shirtShade: 's',
  sleeve: 'short',
  legs: 'N',
  legShade: 'K',
  shoes: 'K',
  tall: 1,
  shape: (img, v, y, f) => {
    peakedCap('N', 'Y', 3)(img, v, y, f)
    if (v === 'front') img.rect(9, y + 9, 4, 4, 'o')
    if (v === 'side') img.rect(4, y + 9, 2, 4, 'o')
  },
  detail: (img, v, y) => {
    if (v !== 'side') {
      img.rect(3, y + 7, 2, 1, 'N')
      img.rect(11, y + 7, 2, 1, 'N')
    }
    if (v === 'front') {
      img.rect(7, y + 7, 1, 4, 'N')
      img.rect(10, y + 10, 2, 2, 'W')
      img.rect(10, y + 9, 2, 1, 's')
    }
  },
}

export const doctor: Look = {
  skin: '4',
  shade: 'n',
  hair: 'K',
  shirt: 'W',
  shirtShade: 's',
  sleeve: 'long',
  legs: 'T',
  legShade: 'E',
  shoes: 'W',
  coat: 'W',
  coatShade: 's',
  shape: (img, v, y) => {
    if (v === 'side') img.ellipse(11.5, y - 1.5, 2, 2, 'K')
    else img.ellipse(7.5, y - 2.5, 2.2, 2, 'K')
  },
  detail: (img, v, y) => {
    if (v === 'side') {
      img.rect(9, y - 1, 1, 2, 'V')
    } else {
      img.rect(6, y - 2, 4, 1, 'V')
    }
    if (v === 'front') {
      img.rect(5, y + 3, 2, 2, 'i')
      img.rect(9, y + 3, 2, 2, 'i')
      img.set(6, y + 4, 'K')
      img.set(9, y + 4, 'K')
      img.rect(7, y + 3, 2, 1, 'g')
      img.rect(6, y + 7, 4, 1, 't')
      img.rect(7, y + 8, 2, 6, 't')
      img.set(5, y + 7, 'G')
      img.set(5, y + 8, 'G')
      img.set(6, y + 9, 'G')
      img.set(10, y + 7, 'G')
      img.set(10, y + 8, 'G')
      img.set(9, y + 10, 'R')
      img.set(9, y + 9, 'G')
      img.rect(4, y + 13, 2, 1, 's')
      img.rect(10, y + 13, 2, 1, 's')
    }
    if (v === 'side') {
      img.rect(4, y + 3, 2, 2, 'i')
      img.set(5, y + 4, 'K')
      img.rect(6, y + 3, 3, 1, 'g')
      img.rect(5, y + 7, 1, 6, 't')
    }
    if (v === 'back') {
      img.rect(5, y + 7, 6, 1, 'G')
      img.rect(7, y + 12, 2, 1, 's')
    }
  },
}
