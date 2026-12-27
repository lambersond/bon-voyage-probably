import { LAST_GUEST_DECK, NO_SUCH_DECK } from '../constants'
import { blockersOf } from '../undead'
import type {
  Deck,
  Dir,
  GameState,
  Room,
  RoomKind,
  Ship,
  Spot,
  TileKind,
} from '../types'
import type { Ground, Lookup, Plan } from './types'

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

export const leadsDown = (tile: TileKind | undefined) =>
  tile === 'stairsDown' || tile === 'stairsRoped'

/** Whatever leads to another deck. */
export const isStairs = (tile: TileKind | undefined) =>
  tile === 'stairsUp' || leadsDown(tile) || tile === 'lift'

/** What `Ground.walk` holds where the player can go. */
export const DRY = 1
export const WATER = 2
export const STAIRS = 3

const footing = (tile: TileKind) => {
  if (tile === 'pool') return WATER
  if (isStairs(tile)) return STAIRS
  return isOpenTile(tile) ? DRY : 0
}

/** Which room each tile is in. */
function mapRooms({ width, tiles, rooms }: Ship): Uint16Array {
  const map = new Uint16Array(tiles.length)
  const paint = (r: Room, n: number) => {
    for (let y = r.y; y < r.y + r.h; y++) {
      map.fill(n, y * width + r.x, y * width + r.x + r.w)
    }
  }
  // The open deck lies around the others, so they go on top of it.
  for (const isOuter of [true, false])
    for (const [i, r] of rooms.entries())
      if ((r.kind === 'outerDeck') === isOuter) paint(r, i + 1)
  return map
}

/** The tiles of all doors, with the rooms beside each. */
function mapDoors({ width, tiles, rooms }: Ship): Map<number, Room[]> {
  const doors = new Map<number, Room[]>()
  for (const [i, tile] of tiles.entries()) {
    if (!isDoor(tile)) continue
    const x = i % width
    const y = Math.floor(i / width)
    const beside = rooms.filter(r =>
      Object.values(STEP).some(([dx, dy]) => contains(r, x + dx, y + dy)),
    )
    doors.set(i, beside)
  }
  return doors
}

/** Picks the doors to some rooms, with the room behind each. */
function pickDoors(
  doors: Plan['doors'],
  test: (room: Room) => boolean,
): Map<number, Room> {
  const found = new Map<number, Room>()
  for (const [i, beside] of doors) {
    const room = beside.find(r => test(r))
    if (room) found.set(i, room)
  }
  return found
}

/** Plans by their rooms, which change much less often than the ship. */
const plans = new WeakMap<readonly Room[], Plan>()

function planOf(ship: Ship): Plan {
  const { width, tiles, rooms, stairs } = ship
  const known = plans.get(rooms)
  if (known?.tiles === tiles) return known
  const doors = mapDoors(ship)
  const plan: Plan = {
    width,
    tiles,
    walk: Uint8Array.from(tiles, tile => footing(tile)),
    stairs: new Map(stairs.map(s => [tileOf(ship, s), tileOf(ship, s.to)])),
    room: mapRooms(ship),
    doors,
    locked: pickDoors(doors, r => r.locked === true),
  }
  plans.set(rooms, plan)
  return plan
}

/**
 * Where there is room to stand or to swim, locked doors or not. Whoever has
 * been a zombie steps aside.
 */
export function groundOf(ship: Ship): Ground {
  const { width, walk: floor, stairs } = planOf(ship)
  const walk = new Uint8Array(floor)
  for (const p of ship.props) if (p.solid) walk[tileOf(ship, p)] = 0
  for (const n of ship.npcs) if (!n.undead) walk[tileOf(ship, n)] = 0
  return { width, walk, stairs }
}

/** The tiles of the doors to some rooms, with the room behind each. */
export const doorsOf = (ship: Ship, test: (room: Room) => boolean) =>
  pickDoors(planOf(ship).doors, test)

/** Ships are never mutated, so what is worked out can be kept per object. */
const cache = new WeakMap<Ship, Lookup>()

export function lookup(ship: Ship): Lookup {
  let found = cache.get(ship)
  if (!found) {
    const { room, locked } = planOf(ship)
    const ground = groundOf(ship)
    for (const i of locked.keys()) ground.walk[i] = 0
    found = { ...ground, room, locked }
    cache.set(ship, found)
  }
  return found
}

const inside = (ship: Ship, x: number, y: number) =>
  x >= 0 && y >= 0 && x < ship.width && y < ship.height

/** Whether the player can stand on a tile, or swim there. */
export function isWalkable(state: GameState, x: number, y: number): boolean {
  const { ship } = state
  const isBlocked = blockersOf(state).some(npc => npc.x === x && npc.y === y)
  if (!inside(ship, x, y) || isBlocked) return false
  const footing = lookup(ship).walk[y * ship.width + x]
  return footing === DRY || footing === WATER
}

/** The stairs that somebody is about to take. */
export const stairsAhead = (ship: Ship, { x, y }: Spot, dir: Dir) =>
  dir === 'up' ? ship.stairs.find(s => s.x === x && s.y === y - 1) : undefined

/** Where a step leads, whether or not something is in the way. */
export function stepFrom(ship: Ship, from: Spot, dir: Dir): Spot {
  const [dx, dy] = STEP[dir]
  const stairs = stairsAhead(ship, from, dir)
  return stairs?.to ?? { x: from.x + dx, y: from.y + dy }
}

const isAnyoneAt = ({ npcs }: Ship, { x, y }: Spot) =>
  npcs.some(npc => npc.x === x && npc.y === y)

/**
 * Where somebody at the end of the stairs can step aside to. In a crowd that is
 * behind the others.
 */
export function asideOf(ship: Ship, end: Spot): Spot | undefined {
  const { walk } = lookup(ship)
  const crowd = [end]
  for (const { x, y } of crowd) {
    for (const dir of DIRS) {
      const spot = { x: x + STEP[dir][0], y: y + STEP[dir][1] }
      if (walk[tileOf(ship, spot)] !== DRY) continue
      if (!isAnyoneAt(ship, spot)) return spot
      if (!crowd.some(q => q.x === spot.x && q.y === spot.y)) crowd.push(spot)
    }
  }
  return undefined
}

/** Whether nothing is in the way of the player's next step. */
export function canStep(state: GameState, dir: Dir): boolean {
  const { ship, player } = state
  const to = stepFrom(ship, player, dir)
  if (!stairsAhead(ship, player, dir)) return isWalkable(state, to.x, to.y)
  return !isAnyoneAt(ship, to) || asideOf(ship, to) !== undefined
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
  leadsOn(lookup(ship).walk, tileOf(ship, from), tileOf(ship, to))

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

/** Whether one room opens into another, as corridors do where they meet. */
const touches = (a: Room, b: Room) =>
  a.x <= b.x + b.w && b.x <= a.x + a.w && a.y <= b.y + b.h && b.y <= a.y + a.h

/** What can be seen from a tile. Corridors show those that they open into. */
export function roomsInSight(ship: Ship, x: number, y: number): Room[] {
  const isHall = (room: Room) => room.kind === 'corridor'
  const beside = roomsBeside(ship, x, y)
  const halls = beside.filter(room => isHall(room))
  return ship.rooms.filter(
    room =>
      beside.includes(room) ||
      (isHall(room) && halls.some(hall => touches(hall, room))),
  )
}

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

/** The deck that somebody is on. */
export const deckAt = ({ decks }: Ship, { y }: { y: number }): Deck =>
  decks.findLast(deck => deck.y <= y)!

/** What the place is called where somebody is. */
export const roomNameAt = (ship: Ship, { x, y }: Spot) =>
  roomAt(ship, x, y)?.name ?? 'Doorway'

/** The same with its deck. */
export const placeName = (ship: Ship, spot: Spot) =>
  `Deck ${deckAt(ship, spot).number}: ${roomNameAt(ship, spot)}`

/** The deck where the day begins, with the pool and everything else. */
export const isOnMainDeck = (ship: Ship, spot: Spot) =>
  deckAt(ship, spot) === ship.decks[0]

/** How many decks down the restricted area it is, or 0 for guest decks. */
export const depthOf = ({ number }: Deck) =>
  Math.max(0, number - LAST_GUEST_DECK - Number(number > NO_SUCH_DECK))

/** Whether somebody is in the restricted area. */
export const isBelow = (ship: Ship, spot: { y: number }) =>
  depthOf(deckAt(ship, spot)) > 0

/**
 * How much of a guest's place this is not: 0 where guests may be, and more for
 * every deck of the restricted area.
 */
export const offLimits = (ship: Ship, spot: Spot) =>
  depthOf(deckAt(ship, spot)) ||
  Number(roomAt(ship, spot.x, spot.y)?.isOffLimits ?? false)

/**
 * The first tile of the decks that nobody is led through on the way between
 * some places, as they are further down the restricted area than all of them.
 */
export function endOf(ship: Ship, ...places: { y: number }[]): number {
  const depth = Math.max(...places.map(spot => depthOf(deckAt(ship, spot))))
  const deeper = ship.decks.find(deck => depthOf(deck) > depth)
  return deeper ? deeper.y * ship.width : ship.tiles.length
}

/** Steps from the nearest of some tiles to every tile, -1 where no way leads. */
export function distances(
  { width, walk, stairs, end = walk.length }: Ground,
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
      const next = at + move
      const isUp = move === -width
      const to = isUp && walk[next] === STAIRS ? stairs.get(next)! : next
      if (to >= end || dist[to] !== -1 || !leadsOn(walk, at, to)) continue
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
