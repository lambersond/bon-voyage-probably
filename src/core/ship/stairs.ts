import { contains, distances, groundOf, tileOf } from '../grid'
import { Retry, type Builder } from './builder'
import type { Rng } from '../rng'
import type { Room, Ship, TileKind } from '../types'

/** Fewest and most steps between the two flights of a deck, as a bird flies. */
const APART = { least: 3, most: 14 } as const

/** Whether stairs fit into a wall: they need more of it on both sides. */
const isFront = (tiles: readonly TileKind[], i: number) =>
  [i - 1, i, i + 1].every(n => tiles[n] === 'wall')

/** Turns some of the walls into stairs, no further apart than need be. */
export function cutStairs(b: Builder, kinds: readonly TileKind[]) {
  const halls = b.rooms.filter(room => room.kind === 'corridor')
  const places = b.r
    .shuffle(halls.flatMap(hall => b.cells({ ...hall, h: 1 })))
    .map(i => i - b.width)
    .filter(i => isFront(b.tiles, i))
  const steps = (i: number, k: number) =>
    Math.abs((i % b.width) - (k % b.width)) +
    Math.abs(Math.floor(i / b.width) - Math.floor(k / b.width))
  const [first, ...others] = places
  if (first === undefined) throw new Retry('no stairs')
  const second = others.find(
    i => steps(i, first) >= APART.least && steps(i, first) <= APART.most,
  )
  for (const [n, kind] of kinds.entries()) {
    const at = [first, second][n]
    if (at === undefined) throw new Retry('no second flight')
    b.tiles[at] = kind
  }
}

/** An opening in a wall of the laundry. Only clean things go up in it. */
export function cutLift(b: Builder) {
  const laundry = b.rooms.find(room => room.kind === 'laundry')
  const at = b.r
    .shuffle(laundry ? b.cells({ ...laundry, h: 1 }) : [])
    .map(i => i - b.width)
    .find(i => isFront(b.tiles, i))
  if (at === undefined) throw new Retry('no lift')
  b.tiles[at] = 'lift'
}

/** Stairs down from a finished deck: from a corridor, or from the open deck. */
export function withStairs(ship: Ship, r: Rng): Ship {
  const { width, tiles, rooms, props, npcs, spawn } = ship
  const steps = distances(groundOf(ship), tileOf(ship, spawn))
  const taken = new Set([...props, ...npcs].map(q => tileOf(ship, q)))
  const isIn = (room: Room, i: number) =>
    contains(room, i % width, Math.floor(i / width))
  const fronts = [...tiles.keys()].filter(
    i => isFront(tiles, i) && steps[i + width]! > 0 && !taken.has(i + width),
  )
  const halls = rooms.filter(room => room.kind === 'corridor')
  const inHalls = fronts.filter(i => halls.some(q => isIn(q, i + width)))
  const outside = fronts.filter(i => tiles[i + width] === 'deck')
  const at = r.pick(inHalls.length > 0 ? inHalls : outside)
  return { ...ship, tiles: tiles.with(at, 'stairsDown') }
}
