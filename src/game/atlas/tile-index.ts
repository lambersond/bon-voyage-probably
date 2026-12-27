import { JOIN } from './joins'
import type { CapSide, FaceStyle } from './types'

const { N, E, S, W, NE, SE, SW, NW } = JOIN

/** Animated tiles (sea, pool) loop over this many frames. */
export const TILE_ANIM_FRAMES = 4

export const FACE_STYLES: readonly FaceStyle[] = [
  'outside',
  'plain',
  'papered',
  'tiled',
  'crew',
]

const CAP_SIDES: readonly CapSide[] = ['open', 'face', 'cap']

/** Drops corner bits that make no visual difference. Leaves 47 shapes. */
const canonical = (m: number) => {
  let out = m & 15
  if (m & N && m & E) out |= m & NE
  if (m & S && m & E) out |= m & SE
  if (m & S && m & W) out |= m & SW
  if (m & N && m & W) out |= m & NW
  return out
}

export const BLOB_MASKS: readonly number[] = Array.from(
  { length: 256 },
  (_, m) => m,
).filter(m => canonical(m) === m)

const blobIndex = new Map(BLOB_MASKS.map((m, i) => [m, i]))

const SIZES = {
  sea: (8 + 8 * 4) * 8 * TILE_ANIM_FRAMES,
  hull: 16 * 2,
  railing: 16 * 8,
  deck: 8 * 2,
  floor: 2 * 2,
  carpet: 16 * 2,
  tileFloor: 2,
  crewFloor: 2,
  wallCap: 18,
  wallFace: FACE_STYLES.length * 2 * 8,
  door: 4,
  crewDoor: 4,
  pool: BLOB_MASKS.length * 4 * TILE_ANIM_FRAMES,
  stairs: 4,
  ropedStairs: 1,
  lift: 1,
} as const

const BASE = {} as Record<keyof typeof SIZES, number>
let count = 0
for (const k of Object.keys(SIZES) as (keyof typeof SIZES)[]) {
  BASE[k] = count
  count += SIZES[k]
}
export const TILE_COUNT = count

const bit = (b: boolean) => (b ? 1 : 0)

/** Frame numbers by explicit variant. Renderers want tileFrame() instead. */
export const tileIndex = {
  /**
   * `ends` matters only when the ship is to the north and its side shows:
   * 2 when that side begins in this tile, 1 when it stops here.
   */
  sea: (shipSides: number, ends: number, pos: number, f: number) => {
    const rest = shipSides >> 1
    const shape = shipSides & N ? 8 + rest * 4 + ends : rest
    return BASE.sea + (shape * 8 + pos) * TILE_ANIM_FRAMES + f
  },
  hull: (seaSides: number, v: number) => BASE.hull + seaSides * 2 + v,
  railing: (join: number, pos: number) => BASE.railing + join * 8 + pos,
  deck: (pos: number, shade: boolean) => BASE.deck + pos * 2 + bit(shade),
  floor: (v: number, shade: boolean) => BASE.floor + v * 2 + bit(shade),
  carpet: (join: number, shade: boolean) => BASE.carpet + join * 2 + bit(shade),
  tileFloor: (shade: boolean) => BASE.tileFloor + bit(shade),
  crewFloor: (shade: boolean) => BASE.crewFloor + bit(shade),
  wallCap: (left: CapSide, right: CapSide, up: boolean) =>
    BASE.wallCap +
    (CAP_SIDES.indexOf(left) * 3 + CAP_SIDES.indexOf(right)) * 2 +
    bit(up),
  wallFace: (
    style: FaceStyle,
    v: number,
    left: boolean,
    right: boolean,
    up: boolean,
  ) =>
    BASE.wallFace +
    (FACE_STYLES.indexOf(style) * 2 + v) * 8 +
    bit(left) * 4 +
    bit(right) * 2 +
    bit(up),
  door: (crew: boolean, sideways: boolean, open: boolean) =>
    (crew ? BASE.crewDoor : BASE.door) + bit(sideways) * 2 + bit(open),
  pool: (mask: number, pos: number, f: number) =>
    BASE.pool +
    ((blobIndex.get(canonical(mask)) ?? 0) * 4 + pos) * TILE_ANIM_FRAMES +
    f,
  stairs: (up: boolean, crew: boolean) => BASE.stairs + bit(up) * 2 + bit(crew),
  ropedStairs: () => BASE.ropedStairs,
  lift: () => BASE.lift,
}
