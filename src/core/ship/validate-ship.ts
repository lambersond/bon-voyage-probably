import {
  contains,
  deckAt,
  distances,
  DRY,
  groundOf,
  isDoor,
  isOpenTile,
  isStairs,
  lookup,
  stepsBeside,
  tileOf,
} from '../grid'
import type { PropKind, Room, RoomKind, Ship, Spot } from '../types'
import type { Survey } from './types'

const REQUIRED: readonly [RoomKind, number][] = [
  ['playerCabin', 1],
  ['cabin', 3],
  ['corridor', 1],
  ['buffet', 1],
  ['bar', 1],
  ['pool', 1],
  ['medical', 1],
  ['muster', 1],
  ['theatre', 1],
  ['shop', 1],
  ['restroom', 1],
  ['bridge', 1],
  ['crew', 1],
  ['outerDeck', 1],
]

/** Fewest props of a kind, and what is said when there are not enough. */
const SUPPLIES: readonly { kind: PropKind; least: number; problem: string }[] =
  [
    { kind: 'toilet', least: 2, problem: 'toilets' },
    { kind: 'sink', least: 3, problem: 'sinks' },
    { kind: 'waterFountain', least: 3, problem: 'fountains' },
    { kind: 'noticeBoard', least: 1, problem: 'notice boards' },
    { kind: 'deckChair', least: 3, problem: 'deck chairs' },
  ]

const IN_YOUR_CABIN: readonly PropKind[] = ['bed', 'toilet', 'sink', 'wardrobe']

const STAFFED: readonly RoomKind[] = [
  'buffet',
  'bar',
  'medical',
  'muster',
  'theatre',
  'shop',
  'bridge',
]

/** Longest walk from the player's cabin that still leaves a playable day. */
const FAR = 75
/** How much longer it may be for every deck further down. */
const FAR_BELOW = 45

/**
 * Reads the finished ship only, with no knowledge of how it was built.
 * Returns the problems found.
 */
export function validateShip(ship: Ship): string[] {
  const { width, height, tiles } = ship
  if (tiles.length !== width * height) return ['tile count']
  const main = mainDeckOf(ship)
  return [
    ...checkShape(main),
    ...checkRooms(main),
    ...checkPeople(main),
    ...checkSupplies(main),
    ...checkStairs(ship),
    ...validateDeck(ship),
  ]
}

/** What has to be true of any part of a ship, seen from where one starts. */
export function validateDeck(ship: Ship): string[] {
  const { width, height, rooms, spawn } = ship
  const outside = rooms.find(
    r => r.x < 1 || r.y < 1 || r.x + r.w >= width || r.y + r.h >= height,
  )
  if (outside) return [`${outside.id} out of bounds`]
  const bad = [...checkIds(ship), ...checkPlaces(ship)]
  const ground = groundOf(ship)
  const start = tileOf(ship, spawn)
  if (ground.walk[start] !== DRY) return [...bad, 'spawn blocked']
  const survey: Survey = {
    ship,
    walk: ground.walk,
    dist: distances(ground, start),
  }
  return [
    ...bad,
    ...checkHull(survey),
    ...checkRoomReach(survey),
    ...checkThingReach(survey),
    ...checkLocks(ship, start),
  ]
}

/** The deck with the player's cabin, as a ship of its own. */
function mainDeckOf(ship: Ship): Ship {
  const [main] = ship.decks
  const isHere = (spot: Spot) => deckAt(ship, spot) === main
  return {
    ...ship,
    height: main!.h,
    tiles: ship.tiles.slice(0, ship.width * main!.h),
    rooms: ship.rooms.filter(room => isHere(room)),
    props: ship.props.filter(prop => isHere(prop)),
    npcs: ship.npcs.filter(npc => isHere(npc)),
  }
}

function checkShape({ width, height, tiles }: Ship): string[] {
  const bad: string[] = []
  if (width < 40 || width > 48 || height < 24 || height > 28) bad.push('size')
  const corners = [0, width - 1, width * (height - 1), width * height - 1]
  if (corners.some(i => tiles[i] !== 'sea')) bad.push('not boat-shaped')
  if (!tiles.includes('pool')) bad.push('no water in the pool')
  return bad
}

const checkRooms = ({ rooms }: Ship): string[] =>
  REQUIRED.filter(
    ([kind, count]) => rooms.filter(r => r.kind === kind).length < count,
  ).map(([kind]) => `missing ${kind}`)

const checkIds = ({ rooms, props, npcs }: Ship): string[] =>
  Object.entries({ rooms, props, npcs })
    .filter(([, list]) => new Set(list.map(q => q.id)).size !== list.length)
    .map(([name]) => `${name} with the same id`)

/** Every flight ends at the foot of another one. All but the lift lead back. */
function checkStairs(ship: Ship): string[] {
  const { decks, stairs, tiles, props, npcs } = ship
  const bad = stairs.flatMap((flight, n) => {
    const { to } = flight
    const tile = tiles[tileOf(ship, flight)]
    const back = stairs.find(s => s.x === to.x && s.y === to.y - 1)
    const leadsBack = back?.to.x === flight.x && back.to.y === flight.y + 1
    const isTaken = [...props, ...npcs].some(
      q => q.x === to.x && q.y === to.y && !('solid' in q && !q.solid),
    )
    return [
      ...(isStairs(tile) ? [] : [`no stairs ${n}`]),
      ...(back && (leadsBack || tile === 'lift')
        ? []
        : [`one-way stairs ${n}`]),
      ...(isTaken ? [`stairs ${n} blocked`] : []),
    ]
  })
  const cut = tiles.filter(tile => isStairs(tile)).length
  if (cut !== stairs.length) bad.push('stairs to nowhere')
  if (stairs.length < 2 * (decks.length - 1)) bad.push('too few stairs')
  if (decks.length > 1 && !tiles.includes('lift')) bad.push('no lift')
  return bad
}

function checkPeople({ rooms, npcs, props }: Ship): string[] {
  const bad = STAFFED.filter(kind => {
    const ids = new Set(rooms.filter(r => r.kind === kind).map(r => r.id))
    return !npcs.some(n => n.staff && ids.has(n.roomId))
  }).map(kind => `no staff in ${kind}`)
  if (npcs.length < 13 || npcs.length > 19) bad.push('npc count')
  const chairman = npcs.find(n => n.id === 'chairman')
  const chairs = props.filter(
    p =>
      p.kind === 'deckChair' &&
      chairman &&
      Math.abs(p.x - chairman.x) + Math.abs(p.y - chairman.y) <= 3,
  )
  if (chairs.length < 2) bad.push('nothing to rearrange')
  return bad
}

/** Every prop and person on a tile of its own, of the right sort. */
function checkPlaces({ width, tiles, rooms, props, npcs }: Ship): string[] {
  const bad: string[] = []
  const byId = new Map(rooms.map(r => [r.id, r]))
  const seen = new Set<number>()
  for (const thing of [...props, ...npcs]) {
    const i = thing.y * width + thing.x
    const tile = tiles[i]
    if (seen.has(i)) bad.push(`${thing.id} overlaps`)
    seen.add(i)
    const onRail = 'kind' in thing && thing.kind === 'lifeRing'
    if (onRail ? tile !== 'railing' : !isOpenTile(tile)) {
      bad.push(`${thing.id} on ${tile}`)
    }
    if (isDoor(tile)) bad.push(`${thing.id} in a doorway`)
    const room = byId.get(thing.roomId)
    if (!room || !contains(room, thing.x, thing.y)) {
      bad.push(`${thing.id} outside its room`)
    }
  }
  return bad
}

function checkSupplies({ rooms, props, spawn }: Ship): string[] {
  const bad = SUPPLIES.filter(
    ({ kind, least }) => props.filter(p => p.kind === kind).length < least,
  ).map(q => q.problem)
  const home = rooms.find(r => r.kind === 'playerCabin')
  if (!home) return bad
  if (!contains(home, spawn.x, spawn.y)) bad.push('spawn not in cabin')
  for (const kind of IN_YOUR_CABIN) {
    if (!props.some(p => p.kind === kind && p.roomId === home.id)) {
      bad.push(`no ${kind} in your cabin`)
    }
  }
  return bad
}

/** No way into the sea, no sealed floor and no blocked doors. */
function checkHull({ ship, walk, dist }: Survey): string[] {
  const { width, height, tiles } = ship
  const bad: string[] = []
  for (const [i, tile] of tiles.entries()) {
    if (!isOpenTile(tile)) continue
    const x = i % width
    const y = Math.floor(i / width)
    const near = [i - width, i + width, i - 1, i + 1]
    if (
      !contains({ x: 1, y: 1, w: width - 2, h: height - 2 }, x, y) ||
      near.some(n => tiles[n] === 'sea')
    ) {
      bad.push(`hull open at ${x},${y}`)
      continue
    }
    if (walk[i] === 1 && dist[i] === -1) bad.push(`sealed tile ${x},${y}`)
    const [up, down, left, right] = near.map(n => walk[n] === 1)
    if (isDoor(tile) && !(up && down) && !(left && right)) {
      bad.push(`door blocked at ${x},${y}`)
    }
  }
  return bad
}

function checkRoomReach({ ship, dist }: Survey): string[] {
  return ship.rooms.flatMap(room => {
    const nearest = nearestSteps(room, ship.width, dist)
    if (nearest === Infinity) return [`${room.id} unreachable`]
    const far = FAR + FAR_BELOW * ship.decks.indexOf(deckAt(ship, room))
    return nearest > far ? [`${room.id} too far`] : []
  })
}

function nearestSteps(room: Room, width: number, dist: Int16Array): number {
  let nearest = Infinity
  for (let y = room.y; y < room.y + room.h; y++) {
    for (let x = room.x; x < room.x + room.w; x++) {
      const steps = dist[y * width + x]!
      if (steps >= 0) nearest = Math.min(nearest, steps)
    }
  }
  return nearest
}

const checkThingReach = ({ ship, dist }: Survey): string[] =>
  [...ship.props, ...ship.npcs]
    .filter(q => stepsBeside(dist, ship.width, q.y * ship.width + q.x) < 0)
    .map(q => `${q.id} unreachable`)

/** With the locks on, only what is behind them may be out of reach. */
function checkLocks(ship: Ship, start: number): string[] {
  const shut = new Set(ship.rooms.filter(r => r.locked).map(r => r.id))
  const isOpen = ({ roomId }: { roomId: string }) => !shut.has(roomId)
  const ground = lookup(ship)
  const survey: Survey = {
    ship: {
      ...ship,
      rooms: ship.rooms.filter(r => !shut.has(r.id)),
      props: ship.props.filter(p => isOpen(p)),
      npcs: ship.npcs.filter(n => isOpen(n)),
    },
    walk: ground.walk,
    dist: distances(ground, start),
  }
  return [...checkRoomReach(survey), ...checkThingReach(survey)].map(
    problem => `locks: ${problem}`,
  )
}
