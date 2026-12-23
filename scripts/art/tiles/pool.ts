import { JOIN, TILE } from '@/game/atlas'
import type { Img } from '../img'

const { N, E, S, W, NE, SE, SW, NW } = JOIN

/** One tile of water, with a tiled edge wherever the pool stops. */
export const poolTile = (base: Img, m: number) => {
  const img = base
  const edge = (x: number, y: number, w: number, h: number) =>
    img.rect(x, y, w, h, 'W')
  if (!(m & N)) {
    img.rect(0, 3, TILE, 5, 'T')
    for (let x = 1; x < 16; x += 4) img.rect(x, 4, 3, 2, 't')
    img.rect(0, 7, TILE, 1, 'D')
  }
  if (!(m & W)) img.rect(3, m & N ? 0 : 4, 1, 16, 'T')
  if (!(m & E)) img.rect(12, m & N ? 0 : 4, 1, 16, 'T')
  if (!(m & N)) {
    edge(0, 0, 16, 3)
    img.rect(0, 0, TILE, 1, 's')
    img.rect(0, 3, TILE, 1, 'N')
  }
  if (!(m & S)) {
    img.rect(0, 11, TILE, 1, 'T')
    img.rect(0, 12, TILE, 1, 'N')
    edge(0, 13, 16, 3)
    img.rect(0, 15, TILE, 1, 'g')
  }
  if (!(m & W)) {
    img.rect(3, m & N ? 0 : 3, 1, (m & S ? 16 : 13) - (m & N ? 0 : 3), 'N')
    edge(0, 0, 3, 16)
    img.rect(0, 0, 1, TILE, 's')
  }
  if (!(m & E)) {
    img.rect(12, m & N ? 0 : 3, 1, (m & S ? 16 : 13) - (m & N ? 0 : 3), 'N')
    edge(13, 0, 3, 16)
    img.rect(15, 0, 1, TILE, 's')
  }
  if (!(m & N)) img.rect(0, 0, TILE, 1, 's')
  if (!(m & S)) img.rect(0, 15, TILE, 1, 'g')
  const inner = (x: number, y: number, low: boolean) => {
    const px = x === 0 ? 0 : 12
    img.rect(px, low ? 12 : 0, 4, 4, 'N')
    img.rect(x, y, 3, 3, 'W')
    if (low) return
    img.rect(x, 4, 3, 3, 'T')
    img.rect(x, 7, 3, 1, 'D')
  }
  if (m & N && m & W && !(m & NW)) inner(0, 0, false)
  if (m & N && m & E && !(m & NE)) inner(13, 0, false)
  if (m & S && m & W && !(m & SW)) inner(0, 13, true)
  if (m & S && m & E && !(m & SE)) inner(13, 13, true)
  const joint = (x: number, y: number) => img.set(x, y, 's')
  if (!(m & N) || !(m & S))
    for (const y of [m & N ? -1 : 1, m & S ? -1 : 13])
      if (y >= 0) {
        joint(7, y)
        joint(7, y + 1)
      }
  if (!(m & W)) img.rect(1, 7, 2, 1, 's')
  if (!(m & E)) img.rect(13, 7, 2, 1, 's')
  return img
}
