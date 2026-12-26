import type { Look } from './types'

/** Runs the engines. A hard hat, ear protectors and a boiler suit. */
export const engineer: Look = {
  skin: '4',
  shade: 'n',
  hair: 'K',
  shirt: 'B',
  shirtShade: 'D',
  sleeve: 'long',
  legs: 'B',
  legShade: 'D',
  shoes: 'K',
  tall: 1,
  shape: (img, v, y) => {
    img.rect(4, y - 2, 8, 2, 'Y')
    img.rect(5, y - 3, 6, 1, 'Y')
    if (v === 'side') {
      img.rect(2, y, 10, 1, 'Y')
      img.rect(8, y + 2, 3, 3, 'R')
      return
    }
    img.rect(3, y, 10, 1, 'Y')
    img.rect(3, y + 2, 1, 3, 'R')
    img.rect(12, y + 2, 1, 3, 'R')
  },
  detail: (img, v, y) => {
    img.rect(6, y - 3, 3, 1, 'c')
    if (v === 'side') {
      img.rect(3, y, 9, 1, 'O')
      img.set(9, y + 3, 'P')
      img.rect(5, y + 11, 6, 1, 'Y')
      return
    }
    img.rect(4, y, 8, 1, 'O')
    img.rect(4, y + 11, 8, 1, 'Y')
    if (v === 'back') {
      img.rect(5, y + 8, 6, 1, 'W')
      return
    }
    // A zip, a name tag, and the oil that comes with the job.
    img.rect(7, y + 7, 1, 6, 's')
    img.rect(9, y + 8, 2, 1, 'W')
    img.set(5, y + 9, 'N')
    img.set(6, y + 14, 'N')
  },
}

/** Keeps things oiled. An orange suit that can be seen in the dark. */
export const mechanic: Look = {
  skin: '1',
  shade: '2',
  hair: 'o',
  shirt: 'O',
  shirtShade: 'R',
  sleeve: 'short',
  legs: 'O',
  legShade: 'R',
  shoes: 'n',
  wide: true,
  shape: (img, v, y) => {
    img.rect(4, y - 1, 8, 2, 'R')
    img.rect(5, y - 2, 6, 1, 'R')
    if (v === 'back') img.rect(9, y + 1, 3, 3, 'R')
    if (v === 'side') {
      img.rect(10, y, 3, 3, 'R')
      img.rect(1, y + 9, 2, 6, 's')
      img.rect(0, y + 8, 4, 2, 's')
    }
    if (v === 'front') {
      img.rect(13, y + 9, 2, 6, 's')
      img.rect(12, y + 8, 4, 2, 's')
    }
  },
  detail: (img, v, y) => {
    for (const x of [5, 8, 10]) img.set(x, y - 1, 'W')
    if (v === 'side') {
      img.rect(5, y + 9, 6, 1, 'W')
      img.rect(5, y + 15, 5, 1, 'W')
      img.rect(1, y + 8, 2, 1, 'K')
      return
    }
    img.rect(5, y + 9, 6, 1, 'W')
    img.rect(5, y + 15, 2, 1, 'W')
    img.rect(9, y + 15, 2, 1, 'W')
    if (v === 'back') return
    img.rect(13, y + 8, 2, 1, 'K')
    img.rect(6, y + 5, 4, 1, 'o')
    img.set(9, y + 4, 'N')
    img.set(6, y + 12, 'N')
    img.set(7, y + 11, 'N')
  },
}

/** Washes for the whole ship. A tunic, an apron and a scarf. */
export const launderer: Look = {
  skin: '3',
  shade: '4',
  hair: 'K',
  shirt: 't',
  shirtShade: 'T',
  sleeve: 'short',
  legs: 'W',
  legShade: 's',
  shoes: 'M',
  tall: -1,
  shape: (img, v, y) => {
    img.rect(4, y - 1, 8, 3, 'P')
    img.rect(5, y - 2, 6, 1, 'P')
    if (v === 'front') {
      img.rect(6, y - 4, 2, 2, 'P')
      img.rect(9, y - 4, 2, 2, 'P')
      // A pile of towels, still warm.
      img.rect(4, y + 9, 8, 5, 'W')
    }
    if (v === 'back') img.rect(4, y + 1, 8, 2, 'P')
    if (v === 'side') {
      img.rect(8, y + 1, 4, 2, 'P')
      img.rect(5, y - 4, 2, 2, 'P')
      img.rect(1, y + 9, 5, 5, 'W')
    }
  },
  detail: (img, v, y) => {
    for (const [x, dy] of [
      [5, 0],
      [8, -1],
      [10, 1],
    ] as const)
      img.set(x, y + dy, 'M')
    if (v === 'front') {
      img.rect(4, y + 11, 8, 1, 'b')
      img.rect(4, y + 13, 8, 1, 'b')
      img.rect(7, y + 6, 2, 1, 'R')
    }
    if (v === 'side') {
      img.rect(1, y + 11, 5, 1, 'b')
      img.rect(1, y + 13, 5, 1, 'b')
    }
    if (v === 'back') {
      img.rect(5, y + 11, 6, 1, 'W')
      img.rect(7, y + 12, 2, 2, 'W')
    }
  },
}

/** Carries, scrubs, and sleeps in the bunk above. */
export const deckhand: Look = {
  skin: '2',
  shade: '3',
  hair: 'n',
  shirt: 'W',
  shirtShade: 's',
  sleeve: 'long',
  legs: 'N',
  legShade: 'K',
  shoes: 'w',
  shape: (img, v, y) => {
    img.rect(4, y - 1, 8, 3, 'e')
    img.rect(5, y - 2, 6, 1, 'e')
    img.rect(7, y - 3, 2, 1, 'W')
    if (v === 'back') img.rect(4, y + 1, 8, 2, 'e')
  },
  detail: (img, v, y) => {
    img.rect(4, y + 1, 8, 1, 'E')
    const [from, wide] = v === 'side' ? [5, 5] : [4, 8]
    for (const dy of [8, 10]) img.rect(from, y + dy, wide, 1, 'B')
    if (v !== 'side') {
      for (const dy of [8, 10]) {
        img.rect(3, y + dy, 1, 1, 'B')
        img.rect(12, y + dy, 1, 1, 'B')
      }
    }
    if (v === 'front') {
      // A scarf, and a beard that is nearly regulation.
      img.rect(6, y + 7, 4, 1, 'R')
      img.set(7, y + 8, 'R')
      img.rect(5, y + 5, 6, 2, 'n')
      img.rect(7, y + 5, 2, 1, 'P')
    }
    if (v === 'side') img.rect(3, y + 5, 4, 2, 'n')
  },
}
