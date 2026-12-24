import { JOIN, TILE } from '@/game/atlas'
import type { Img } from '../img'
import type { Block } from './types'

const { N, E, S, W } = JOIN

/** A box that joins its neighbors: counters, stage, tables, consoles. */
export const block = (img: Img, join: number, b: Block) => {
  const y0 = TILE - b.rise
  const l = join & W ? 0 : 1
  const r = join & E ? 15 : 14
  const w = r - l + 1
  const joinedDown = !!(join & S)
  const bottom = joinedDown ? 31 : 30 - b.face
  img.rect(l, y0, w, bottom - y0 + 1, b.top)
  if (!(join & N)) img.rect(l, y0, w, 1, b.lite)
  if (!(join & W)) img.rect(l, y0, 1, bottom - y0 + 1, b.lite)
  if (!joinedDown) {
    img.rect(l, bottom + 1, w, b.face, b.front)
    img.rect(l, 30, w, 1, b.dark)
    img.rect(l, bottom, w, 1, b.lite)
    img.rect(l, 31, w, 1, 'K')
    img.rect(l, bottom + 1, w, 1, b.dark)
  }
  if (!(join & N)) img.rect(l, y0 - 1, w, 1, 'K')
  if (!(join & W)) img.rect(0, y0, 1, 31 - y0, 'K')
  if (!(join & E)) img.rect(15, y0, 1, 31 - y0, 'K')
  return img
}
