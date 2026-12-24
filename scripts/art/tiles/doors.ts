import { Img } from '../img'
import { TILE, type Color } from '@/game/atlas'

export const doorTile = (crew: boolean, sideways: boolean, open: boolean) => {
  const img = new Img(TILE, TILE, crew ? 'g' : 'w')
  const main: Color = crew ? 's' : 'T'
  const lite: Color = crew ? 'W' : 't'
  const dark: Color = crew ? 'g' : 'E'
  if (sideways) {
    img.rect(0, 0, TILE, TILE, crew ? 'G' : 'o')
    for (let y = 3; y < 16; y += 4) img.rect(0, y, TILE, 1, crew ? 'g' : 'w')
    img.rect(0, 0, TILE, 2, crew ? 'K' : 'w')
    for (const x of [0, 14]) {
      img.rect(x, 0, 2, TILE, 'Y')
      if (crew) for (let y = 0; y < 16; y += 4) img.rect(x, y, 2, 2, 'K')
    }
    if (open) {
      img.rect(2, 0, 12, 5, 'K')
      img.rect(3, 0, 10, 2, lite)
      img.rect(3, 2, 10, 2, main)
      img.set(4, 2, 'Y')
    } else {
      img.rect(5, 0, 6, TILE, 'K')
      img.rect(6, 0, 4, 13, main)
      img.rect(6, 0, 1, 13, lite)
      img.rect(6, 13, 4, 2, dark)
      img.rect(4, 7, 1, 2, 'K')
      img.rect(11, 7, 1, 2, 'K')
      img.rect(3, 7, 1, 2, 'Y')
      img.rect(12, 7, 1, 2, 'Y')
    }
    return img
  }
  img.rect(0, 0, TILE, TILE, 'W')
  img.rect(0, 0, TILE, 1, 'K')
  img.rect(0, 2, TILE, 1, 's')
  img.rect(0, 3, TILE, 13, 'K')
  img.rect(1, 3, 14, 13, crew ? 'Y' : 'o')
  if (crew)
    for (let i = 0; i < 16; i += 4) {
      img.rect(1, 3 + i, 1, 2, 'K')
      img.rect(14, 3 + i, 1, 2, 'K')
      img.rect(1 + i, 3, 2, 1, 'K')
    }
  img.rect(2, 4, 12, 12, 'K')
  if (open) {
    img.rect(3, 5, 10, 11, 'n')
    img.rect(3, 12, 10, 4, 'w')
    img.rect(3, 5, 2, 11, main)
    img.rect(3, 5, 1, 11, lite)
    return img
  }
  img.rect(3, 5, 10, 11, main)
  img.rect(3, 5, 10, 1, lite)
  img.rect(3, 5, 1, 11, lite)
  img.rect(12, 6, 1, 10, dark)
  if (crew) {
    img.art(
      `
      .RRRR.
      RRRRRR
      RWWWWR
      RRRRRR
      .RRRR.`,
      5,
      6,
    )
    img.rect(4, 13, 8, 2, 'g')
  } else {
    img.art(
      `
      .YYYY.
      YiibbY
      YibbBY
      .YYYY.`,
      5,
      6,
    )
    img.rect(5, 12, 5, 3, dark)
  }
  img.rect(11, 11, 1, 2, 'Y')
  return img
}
