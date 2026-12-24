import { Img } from '../img'
import { TILE, type CapSide, type Color, type FaceStyle } from '@/game/atlas'

export const wallCapTile = (left: CapSide, right: CapSide, up: boolean) => {
  const img = new Img(TILE, TILE, 's')
  img.rect(3, 0, 10, TILE, 'W')
  if (left === 'cap') img.rect(0, 0, 8, TILE, 'W')
  if (right === 'cap') img.rect(8, 0, 8, TILE, 'W')
  const side = (s: CapSide, x: number) => {
    if (s === 'open') img.rect(x, 0, 1, TILE, 'K')
    if (s === 'face') {
      img.rect(x === 0 ? 0 : 13, 0, 3, 5, 'W')
      img.rect(x, 5, 1, 11, 'K')
    }
  }
  side(left, 0)
  side(right, 15)
  if (!up) {
    img.rect(0, 0, TILE, 1, 'K')
    if (left !== 'open' || right !== 'open') img.rect(1, 1, 14, 1, 'W')
  }
  return img
}

export const wallFaceTile = (
  style: FaceStyle,
  detail: boolean,
  left: boolean,
  right: boolean,
  up: boolean,
) => {
  const img = new Img(TILE, TILE, 'W')
  img.rect(0, 3, TILE, 1, 's')
  img.rect(0, 4, TILE, 1, 'K')
  const band = (y: number, h: number, c: Color) => img.rect(0, y, TILE, h, c)
  if (style === 'outside') {
    band(5, 11, 'i')
    band(5, 1, 's')
    band(12, 2, 'B')
    band(14, 1, 's')
    if (detail) {
      img.rect(4, 6, 8, 6, 'G')
      img.rect(5, 7, 6, 4, 'N')
      img.art('bb.b\nb.b.', 5, 7)
    }
  }
  if (style === 'plain') {
    band(5, 7, 'c')
    band(5, 1, 'p')
    band(11, 1, 'Y')
    band(12, 3, 'w')
    img.rect(3, 12, 1, 3, 'n')
    img.rect(11, 12, 1, 3, 'n')
    if (detail) {
      img.rect(4, 6, 8, 5, 'n')
      img.rect(5, 7, 6, 3, 'b')
      img.art('..W...\n.ReeR.\nBBBBBB', 5, 7)
    }
  }
  if (style === 'papered') {
    band(5, 7, 'P')
    for (let x = 1; x < 16; x += 4) img.rect(x, 5, 2, 7, 'c')
    band(5, 1, 'M')
    band(11, 1, 'Y')
    band(12, 3, 'w')
    img.rect(3, 12, 1, 3, 'n')
    img.rect(11, 12, 1, 3, 'n')
    if (detail) {
      img.art(
        `
        .YYYY.
        YYWWYY
        .OYYO.
        ..nn..`,
        5,
        6,
      )
    }
  }
  if (style === 'tiled') {
    band(5, 10, 'W')
    band(5, 1, 's')
    for (let x = 3; x < 16; x += 4) img.rect(x, 5, 1, 10, 's')
    band(9, 1, 't')
    band(10, 1, 'T')
    if (detail) {
      img.rect(4, 5, 8, 5, 'G')
      img.rect(5, 6, 6, 3, 'i')
      img.line(6, 8, 8, 6, 'W')
    }
  }
  if (style === 'crew') {
    band(5, 10, 'g')
    band(5, 1, 'G')
    band(11, 1, 'G')
    if (detail) {
      band(6, 2, 'R')
      band(8, 1, 'r')
      img.rect(10, 5, 2, 7, 'G')
      img.set(10, 9, 'Y')
    } else {
      band(7, 2, 's')
      band(9, 1, 'G')
    }
  }
  band(15, 1, 'K')
  if (!up) band(0, 1, 'K')
  if (!left) img.rect(0, 0, 1, TILE, 'K')
  if (!right) img.rect(15, 0, 1, TILE, 'K')
  return img
}
