import { blockersOf } from '../undead'
import type {
  Dir,
  GameState,
  Room,
  RoomKind,
  Ship,
  Spot,
  TileKind,
} from '../types'
import type { Lookup } from './types'

export const STEP: Record<Dir, readonly [number, number]> = {
  up: [0, -1],
  down: [0, 1],
  left: [-1, 0],
  right: [1, 0],
}

/** Searches try the directions in this order. */
export const DIRS: readonly Dir[] = ['up', 'down', 'left', 'right']

const OPEN_TILES: ReadonlySet<TileKind> = new Set<TileKind>([
  'deck',
  'floor',
  'carpet',
  'tileFloor',
  'crewFloor',
  'door',
  'crewDoor',
])

export const isOpenTile = (tile: TileKind | undefined) =>
  tile !== undefined && OPEN_TILES.has(tile)

export const isDoor = (tile: TileKind | undefined) =>
  tile === 'door' || tile === 'crewDoor'

/** What `Lookup.walk` holds for a tile the player can be on. */
export const DRY = 1
export const WATER = 2

/** Ships are never mutated, so derived grids can be cached per object. */
const cache = new WeakMap<Ship, Lookup>()

const footing = (tile: TileKind) => {
  if (tile === 'pool') return WATER
  return isOpenTile(tile) ? DRY : 0
}

/**
 * Where there is room to stand or to swim, locked doors or not. Whoever has
 * been a zombie steps aside.
 */
export function buildWalk(ship: Ship): Uint8Array {
  const { width, tiles } = ship
  const walk = Uint8Array.from(tiles, tile => footing(tile))
  for (const p of ship.props) if (p.solid) walk[p.y * width + p.x] = 0
  for (const n of ship.npcs) if (!n.undead) walk[n.y * width + n.x] = 0
  return walk
}

/** The tiles of the doors to some rooms, with the room behind each. */
export function doorsOf(
  { width, tiles, rooms }: Ship,
  test: (room: Room) => boolean,
): Map<number, Room> {
  const wanted = rooms.filter(r => test(r))
  const found = new Map<number, Room>()
  for (const [i, tile] of tiles.entries()) {
    if (!isDoor(tile)) continue
    const x = i % width
    const y = Math.floor(i / width)
    const room = wanted.find(r =>
      Object.values(STEP).some(([dx, dy]) => contains(r, x + dx, y + dy)),
    )
    if (room) found.set(i, room)
  }
  return found
}

export function lookup(ship: Ship): Lookup {
  let found = cache.get(ship)
  if (!found) {
    const room = new Uint8Array(ship.tiles.length)
    const paint = (r: Room, n: number) => {
      for (let y = r.y; y < r.y + r.h; y++) {
        for (let x = r.x; x < r.x + r.w; x++) room[y * ship.width + x] = n
      }
    }
    const isOuter = (r: Room) => r.kind === 'outerDeck'
    for (const [i, r] of ship.rooms.entries()) if (isOuter(r)) paint(r, i + 1)
    for (const [i, r] of ship.rooms.entries()) if (!isOuter(r)) paint(r, i + 1)
    const walk = buildWalk(ship)
    const locked = doorsOf(ship, r => r.locked === true)
    for (const i of locked.keys()) walk[i] = 0
    found = { walk, room, locked }
    cache.set(ship, found)
  }
  return found
}

const inside = (ship: Ship, x: number, y: number) =>
  x >= 0 && y >= 0 && x < ship.width && y < ship.height

/** Whether the player can step onto a tile, or into the water there. */
export function isWalkable(state: GameState, x: number, y: number): boolean {
  const { ship } = state
  const isBlocked = blockersOf(state).some(npc => npc.x === x && npc.y === y)
  if (!inside(ship, x, y) || isBlocked) return false
  return lookup(ship).walk[y * ship.width + x] !== 0
}

/** Routes lead out of the water, but never into it. */
const leadsOn = (walk: Uint8Array, from: number, to: number) =>
  walk[to] === DRY || (walk[to] === WATER && walk[from] === WATER)

/** Whether a route may go on from one tile to the next. */
export const isOnTheWay = (
  { ship }: GameState,
  from: Spot,
  to: Spot,
): boolean =>
  inside(ship, to.x, to.y) &&
  leadsOn(
    lookup(ship).walk,
    from.y * ship.width + from.x,
    to.y * ship.width + to.x,
  )

export function tileAt(ship: Ship, x: number, y: number): TileKind {
  return inside(ship, x, y) ? ship.tiles[y * ship.width + x]! : 'sea'
}

/** The room that a door keeps shut, if this is a locked door. */
export const lockedRoomAt = (
  ship: Ship,
  x: number,
  y: number,
): Room | undefined =>
  inside(ship, x, y) ? lookup(ship).locked.get(y * ship.width + x) : undefined

/** The tiles of the locked doors to a room. */
export const doorsTo = (ship: Ship, roomId: string): number[] =>
  [...lookup(ship).locked].flatMap(([i, { id }]) => (id === roomId ? [i] : []))

export const tileOf = ({ width }: Ship, { x, y }: Spot) => y * width + x

/** Whether a room, or any rectangle of tiles, has a tile in it. */
export const contains = (
  rect: Pick<Room, 'x' | 'y' | 'w' | 'h'>,
  x: number,
  y: number,
) => x >= rect.x && y >= rect.y && x < rect.x + rect.w && y < rect.y + rect.h

/** The room a tile belongs to. Doorways and walls belong to none indoors. */
export function roomAt(ship: Ship, x: number, y: number): Room | undefined {
  if (!inside(ship, x, y)) return undefined
  const room = ship.rooms[lookup(ship).room[y * ship.width + x]! - 1]
  if (room?.kind !== 'outerDeck') return room
  return isOpenAir(ship, x, y) ? room : undefined
}

const NEAR = [[0, 0], ...Object.values(STEP)] as const

/**
 * The rooms that a tile lies in or next to, apart from the open deck: for a
 * door, those on both sides of it, and where corridors cross, all of them.
 */
export const roomsBeside = (ship: Ship, x: number, y: number): Room[] =>
  ship.rooms.filter(
    room =>
      room.kind !== 'outerDeck' &&
      NEAR.some(([dx, dy]) => contains(room, x + dx, y + dy)),
  )

export const roomKindAt = (
  ship: Ship,
  x: number,
  y: number,
): RoomKind | undefined => roomAt(ship, x, y)?.kind

export const isWater = (ship: Ship, x: number, y: number) =>
  tileAt(ship, x, y) === 'pool'

export function isOpenAir(ship: Ship, x: number, y: number): boolean {
  const tile = tileAt(ship, x, y)
  return tile === 'deck' || tile === 'pool' || tile === 'railing'
}

/** Steps from the nearest of some tiles to every tile, -1 where no way leads. */
export function distances(
  walk: Uint8Array,
  width: number,
  ...from: readonly number[]
): Int16Array {
  const dist = new Int16Array(walk.length).fill(-1)
  const queue = new Int16Array(walk.length)
  let tail = 0
  for (const at of from) {
    dist[at] = 0
    queue[tail++] = at
  }
  for (let head = 0; head < tail; head++) {
    const at = queue[head]!
    for (const move of [-width, width, -1, 1]) {
      const to = at + move
      if (dist[to] !== -1 || !leadsOn(walk, at, to)) continue
      dist[to] = dist[at]! + 1
      queue[tail++] = to
    }
  }
  return dist
}

/** Steps needed to stand beside a tile, or -1. */
export function stepsBeside(dist: Int16Array, width: number, at: number) {
  let best = -1
  for (const move of [-width, width, -1, 1]) {
    const d = dist[at + move] ?? -1
    if (d >= 0 && (best < 0 || d < best)) best = d
  }
  return best
}
