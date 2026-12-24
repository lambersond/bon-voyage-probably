import { Img } from '../img'
import { JOIN, TILE } from '@/game/atlas'

const { N, E, S, W } = JOIN

export const carpetTile = (join: number) => {
  const img = new Img(TILE, TILE, 'r')
  for (let i = 0; i < 8; i++) {
    for (const [x, y] of [
      [7 - i, i],
      [8 + i, i],
      [7 - i, 15 - i],
      [8 + i, 15 - i],
    ] as const)
      img.set(x, y, 'R')
  }
  img.art(
    `
    .Y..Y.
    ..OO..
    ..OO..
    .Y..Y.`,
    5,
    6,
  )
  const edge = (x: number, y: number, w: number, h: number) =>
    img.rect(x, y, w, h, 'r')
  if (!(join & N)) edge(0, 0, 16, 3)
  if (!(join & S)) edge(0, 13, 16, 3)
  if (!(join & W)) edge(0, 0, 3, 16)
  if (!(join & E)) edge(13, 0, 3, 16)
  const x0 = join & W ? 0 : 1
  const x1 = join & E ? 15 : 14
  const y0 = join & N ? 0 : 1
  const y1 = join & S ? 15 : 14
  if (!(join & N)) img.rect(x0, 1, x1 - x0 + 1, 1, 'Y')
  if (!(join & S)) img.rect(x0, 14, x1 - x0 + 1, 1, 'Y')
  if (!(join & W)) img.rect(1, y0, 1, y1 - y0 + 1, 'Y')
  if (!(join & E)) img.rect(14, y0, 1, y1 - y0 + 1, 'Y')
  return img
}

export const floorTile = (odd: number) => {
  const img = new Img(TILE, TILE, odd ? 'c' : 'p')
  if (odd) {
    img.line(2, 6, 6, 2, 'W')
    img.line(3, 6, 6, 3, 'W')
    img.line(10, 13, 13, 10, 'W')
  } else {
    img.line(2, 6, 6, 2, 'c')
    img.line(10, 13, 13, 10, 'c')
  }
  img.rect(0, 15, TILE, 1, 'o')
  img.rect(15, 0, 1, TILE, 'o')
  return img
}

export const tileFloorTile = () => {
  const img = new Img(TILE, TILE, 'W')
  for (let y = 0; y < 16; y += 8)
    for (let x = 0; x < 16; x += 8) {
      if ((x + y) % 16 === 0) img.rect(x, y, 8, 8, 'a')
      img.rect(x, y + 7, 8, 1, 's')
      img.rect(x + 7, y, 1, 8, 's')
      img.set(x + 1, y + 1, (x + y) % 16 === 0 ? 'W' : 'i')
    }
  return img
}

export const crewFloorTile = () => {
  const img = new Img(TILE, TILE, 'g')
  for (let y = 0; y < 16; y += 4)
    for (let x = 0; x < 16; x += 4) {
      if ((x + y) % 8 === 0) {
        img.set(x + 1, y + 2, 's')
        img.set(x + 2, y + 1, 's')
        img.set(x + 2, y + 2, 'G')
      } else {
        img.set(x + 1, y + 1, 's')
        img.set(x + 2, y + 2, 's')
        img.set(x + 1, y + 2, 'G')
      }
    }
  img.rect(0, 15, TILE, 1, 'G')
  img.rect(15, 0, 1, TILE, 'G')
  return img
}
