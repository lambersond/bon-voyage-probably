import { Img } from '../img'
import { wrap } from '../utils'
import { JOIN, TILE } from '@/game/atlas'

const { N, E, S, W } = JOIN

/** Sea next to the ship. South of it, this tile also shows the ship's side. */
export const seaTile = (
  base: Img,
  ship: number,
  ends: number,
  frame: number,
) => {
  const img = base
  const foam = (i: number) => wrap(i + frame * 2, 8) < 5
  const side = (edge: number, step: number) => {
    const from = ship & N ? 10 : 0
    for (let i = from; i < TILE; i++) {
      img.set(edge, i, 'K')
      img.set(edge + step, i, 'D')
      img.set(edge + step * 2, i, 'D')
      img.set(edge + step * (foam(i) ? 1 : 2), i, 'i')
    }
  }
  if (ship & S) {
    for (let i = 0; i < TILE; i++) img.set(i, foam(i) ? 13 : 12, 'i')
    img.rect(0, 14, TILE, 1, 'D')
    img.rect(0, 15, TILE, 1, 'K')
  }
  if (ship & N) {
    img.rect(0, 0, TILE, 1, 's')
    img.rect(0, 1, TILE, 3, 'W')
    img.rect(0, 4, TILE, 1, 's')
    img.rect(0, 5, TILE, 3, 'N')
    img.rect(0, 8, TILE, 2, 'R')
    img.rect(0, 10, TILE, 4, 'D')
    for (let i = 0; i < TILE; i++) {
      img.set(i, foam(i) ? 10 : 11, 'W')
      img.set(i, foam(i + 3) ? 11 : 12, 'i')
    }
    if (ends & 2) img.rect(0, 0, 1, 11, 'K')
    if (ends & 1) img.rect(15, 0, 1, 11, 'K')
  }
  if (ship & W) side(0, 1)
  if (ship & E) side(15, -1)
  return img
}

/** White plating. The stripes below it belong to the sea tile. */
export const hullTile = (sea: number, porthole: boolean) => {
  const img = new Img(TILE, TILE, 'W')
  img.rect(0, 0, TILE, 1, 's')
  if (sea & S) {
    if (porthole) {
      img.rect(5, 5, 6, 6, 'g')
      img.rect(6, 4, 4, 8, 'g')
      img.rect(6, 6, 4, 4, 'N')
      img.rect(6, 6, 2, 2, 'b')
    }
  } else img.rect(0, 8, TILE, 1, 's')
  return img
}

export const railingTile = (base: Img, join: number) => {
  const img = base
  const l = join & W || !(join & (N | E | S))
  const r = join & E || !(join & (N | W | S))
  const up = join & N
  const down = join & S
  const x0 = l ? 0 : 6
  const x1 = r ? 15 : 9
  const flat = l || r
  if (up) {
    img.rect(6, 0, 4, 6, 'K')
    img.rect(7, 0, 2, 6, 'W')
  }
  if (flat) {
    for (const y of [3, 8]) {
      img.rect(x0, y, x1 - x0 + 1, y === 3 ? 4 : 3, 'K')
      img.rect(x0, y + 1, x1 - x0 + 1, y === 3 ? 2 : 1, 'W')
      if (y === 3) img.rect(x0, y + 2, x1 - x0 + 1, 1, 's')
    }
    img.rect(x0, 14, x1 - x0 + 1, 1, 'o')
  }
  const post = (x: number) => {
    img.rect(x - 1, 4, 4, 11, 'K')
    img.rect(x, 4, 2, 10, 'W')
    img.rect(x + 1, 6, 1, 8, 's')
  }
  if (down) {
    img.rect(6, 4, 4, 12, 'K')
    img.rect(7, 4, 2, 12, 'W')
    img.rect(8, 7, 1, 9, 's')
    if (flat) img.rect(6, 3, 4, 1, 'K')
  } else post(7)
  if (up && down && !flat) {
    img.rect(5, 6, 6, 4, 'K')
    img.rect(6, 7, 4, 2, 'W')
  }
  if (flat) img.rect(7, 4, 2, 2, 'W')
  return img
}
