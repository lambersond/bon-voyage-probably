import { distances, DRY } from '../grid'
import type { TileKind } from '../types'
import type { Builder } from './builder'

/** Rings of the hull that are told apart. Rooms need the third or deeper. */
const RINGS = 5
const AROUND = [-1, 0, 1] as const

/** Fill the outline of the ship with railing and deck. */
export function shapeHull(
  b: Builder,
  bow: number,
  stern: number,
  bowRight: boolean,
) {
  fillHull(b, bow, stern, bowRight, ['railing', 'deck'])
  trimTip(b)
}

/** The outline further down. There is no way out, and there are no windows. */
export function closeHull(
  b: Builder,
  bow: number,
  stern: number,
  bowRight: boolean,
) {
  fillHull(b, bow, stern, bowRight, ['hull', 'wall'])
}

function fillHull(
  b: Builder,
  bow: number,
  stern: number,
  bowRight: boolean,
  [skin, inside]: readonly [TileKind, TileKind],
) {
  measureDepth(b, silhouette(b, bow, stern, bowRight))
  for (let i = 0; i < b.tiles.length; i++) {
    if (b.depth[i] === 1) b.tiles[i] = skin
    else if (b.depth[i]! > 1) b.tiles[i] = inside
  }
}

/** 1 for every tile of the ship, seen from above. */
function silhouette(
  b: Builder,
  bow: number,
  stern: number,
  bowRight: boolean,
): Uint8Array {
  const { width, height } = b
  const half = (height - 3) / 2
  const middle = (height - 1) / 2
  const shape = new Uint8Array(width * height)
  for (let k = 0; k < width - 2; k++) {
    const x = bowRight ? k + 1 : width - 2 - k
    let reach = half
    const u = (k - (width - 3 - bow)) / bow
    if (u > 0) reach = half * (1 - u * u * u * 0.8)
    if (k < stern) reach = Math.min(reach, half - (stern - k))
    for (let y = 0; y < height; y++) {
      if (Math.abs(y - middle) <= reach) shape[b.at(x, y)] = 1
    }
  }
  return shape
}

/** 1 for the outer skin of the hull, 2 for the next ring in, and so on. */
function measureDepth(b: Builder, shape: Uint8Array) {
  let ring = shape
  for (let level = 1; level <= RINGS; level++) {
    const next = new Uint8Array(ring.length)
    for (let i = 0; i < ring.length; i++) {
      if (!ring[i]) continue
      b.depth[i] = level
      if (isSurrounded(ring, b.width, i)) next[i] = 1
    }
    ring = next
  }
}

const isSurrounded = (ring: Uint8Array, width: number, i: number) =>
  AROUND.every(dy => AROUND.every(dx => ring[i + dy * width + dx] === 1))

/** The tip can pinch off a stray tile of deck. */
function trimTip(b: Builder) {
  const { width, height, tiles } = b
  const walk = Uint8Array.from(tiles, t => (t === 'deck' ? DRY : 0))
  const start = b.at(Math.floor(width / 2), Math.floor(height / 2))
  const dist = distances({ width, walk, stairs: new Map() }, start)
  for (let i = 0; i < tiles.length; i++) {
    if (walk[i] && dist[i] === -1) tiles[i] = 'railing'
  }
}
