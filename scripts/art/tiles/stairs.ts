import { Img } from '../img'
import { TILE, type Color } from '@/game/atlas'

/** From the nearest step to the furthest one. */
const UP: readonly [Color, Color][] = [
  ['s', 'g'],
  ['W', 's'],
  ['W', 's'],
  ['W', 'i'],
]
/** From the lowest towel to the highest one. */
const TOWELS: readonly [Color, Color][] = [
  ['W', 'c'],
  ['W', 'P'],
  ['W', 'c'],
]
const DOWN: readonly [Color, Color][] = [
  ['Y', 's'],
  ['O', 'g'],
  ['w', 'G'],
  ['n', 'N'],
]

/** How low the rope hangs at each pixel from the frame to the middle. */
const SAG = [0, 1, 2, 2, 3, 3, 3] as const

/** An opening in the wall with a load of towels in it, on their way up. */
export const liftTile = () => {
  const img = new Img(TILE, TILE, 'W')
  img.rect(0, 0, TILE, 1, 'K')
  img.rect(0, 2, TILE, 1, 's')
  // The frame, with an arrow over it that says the only way there is.
  img.rect(1, 1, 14, 15, 'K')
  img.rect(2, 2, 12, 14, 's')
  img.rect(7, 2, 2, 1, 'R')
  img.rect(6, 3, 4, 1, 'R')
  img.rect(3, 5, 10, 11, 'K')
  // Two ropes, and a tray full of towels.
  img.rect(4, 5, 1, 9, 'g')
  img.rect(11, 5, 1, 9, 'g')
  for (const [k, [edge, face]] of TOWELS.entries()) {
    const y = 11 - k * 2
    img.rect(5, y, 6, 2, face)
    img.rect(5, y, 6, 1, edge)
  }
  img.rect(3, 13, 10, 1, 'W')
  img.rect(3, 14, 10, 1, 's')
  return img
}

/** A flight of stairs behind an opening in the wall. */
export const stairsTile = (up: boolean, crew: boolean) => {
  const img = new Img(TILE, TILE, 'W')
  img.rect(0, 0, TILE, 1, 'K')
  img.rect(0, 2, TILE, 1, 's')
  img.rect(0, 3, TILE, 13, 'K')
  img.rect(1, 3, 14, 13, crew ? 'g' : 'o')
  img.rect(1, 3, 1, 13, crew ? 's' : 'p')
  img.rect(2, 4, 12, 12, 'K')
  for (const [k, [edge, face]] of (up ? UP : DOWN).entries()) {
    const y = 13 - k * 3
    img.rect(2 + k, y, 12 - k * 2, 3, face)
    img.rect(2 + k, y, 12 - k * 2, 1, edge)
    img.rect(2 + k, y, 1, 3, 'K')
    img.rect(13 - k, y, 1, 3, 'K')
  }
  return img
}

/** The stairs to where no guest should go. A rope hangs across them. */
export const ropedStairsTile = () => {
  const img = stairsTile(false, false)
  for (const [k, sag] of SAG.entries())
    for (const x of [1 + k, 14 - k]) {
      img.set(x, 7 + sag, 'P')
      img.set(x, 8 + sag, 'R')
      img.set(x, 9 + sag, 'r')
    }
  // The hooks that it hangs from.
  for (const x of [0, 14]) img.rect(x, 6, 2, 3, 'Y')
  return img
}
