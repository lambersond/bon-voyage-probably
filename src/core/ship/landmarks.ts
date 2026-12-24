import { Retry, type Builder } from './builder'
import { ROOM_NAMES } from './constants'
import { addRoom } from './rooms'
import type { Rect } from './types'

/** The bridge sticks out of the superstructure, starting at column `x`. */
export function addBridge(b: Builder, x: number, flip: (rect: Rect) => Rect) {
  const { r } = b
  const h = r.int(4, 6)
  const walls = flip({
    x,
    y: Math.floor(b.height / 2) - Math.floor(h / 2) - 1 + r.int(-1, 1),
    w: r.int(5, 6) + 1,
    h: h + 2,
  })
  for (const i of b.cells(walls)) {
    if (b.tiles[i] === 'deck') b.tiles[i] = 'wall'
    if (b.depth[i]! < 3) throw new Retry('bridge overhang')
  }
  addRoom(b, 'bridge', {
    x: walls.x + 1,
    y: walls.y + 1,
    w: walls.w - 2,
    h: walls.h - 2,
  })
}

/** The pool with a strip of deck around the water. */
export function addPool(b: Builder, rect: Rect) {
  const { r } = b
  b.rooms.push({
    id: 'pool',
    kind: 'pool',
    name: r.pick(ROOM_NAMES.pool!),
    ...rect,
  })
  const w = r.int(3, rect.w - 4)
  const h = r.int(4, rect.h - 4)
  if (b.cells(rect).some(i => b.tiles[i] !== 'deck')) {
    throw new Retry('pool overhang')
  }
  const x = rect.x + Math.floor((rect.w - w) / 2)
  const y = rect.y + Math.floor((rect.h - h) / 2)
  b.fill({ x, y, w, h }, 'pool')
}

export function addOpenDeck(b: Builder) {
  b.rooms.push({
    id: 'outerDeck',
    kind: 'outerDeck',
    name: 'Open Deck',
    x: 1,
    y: 1,
    w: b.width - 2,
    h: b.height - 2,
  })
}
