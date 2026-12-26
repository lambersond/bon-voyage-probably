import { contains, distances, lookup, tileOf } from '../grid'
import type { Rng } from '../rng'
import type { Prop, Ship } from '../types'
import type { Loose } from './types'

/**
 * Tiles where something small can lie, and where the player can get to it.
 * Whatever stands right in front of one would hide it, so those come last.
 */
function freeFloor(ship: Ship, r: Rng): number[] {
  const { width, props, npcs, spawn } = ship
  const taken = new Set([...props, ...npcs, spawn].map(p => tileOf(ship, p)))
  const dist = distances(lookup(ship).walk, width, tileOf(ship, spawn))
  const free = [...dist.keys()].filter(i => dist[i]! > 0 && !taken.has(i))
  const isHidden = (i: number) => taken.has(i + width)
  return r
    .shuffle(free)
    .toSorted((a, b) => Number(isHidden(a)) - Number(isHidden(b)))
}

/** Puts each thing on the floor of its room, for as long as there is space. */
export function layOut(ship: Ship, things: readonly Loose[], r: Rng): Ship {
  const free = freeFloor(ship, r)
  const { width } = ship
  const laid = things.flatMap(({ kind, item, room }, n): Prop[] => {
    const at = free.findIndex(i =>
      contains(room, i % width, Math.floor(i / width)),
    )
    if (at === -1) return []
    const [i] = free.splice(at, 1)
    return [
      {
        id: `loose-${n}`,
        kind,
        ...(item && { item }),
        x: i! % width,
        y: Math.floor(i! / width),
        solid: false,
        roomId: room.id,
      },
    ]
  })
  return { ...ship, props: [...ship.props, ...laid] }
}
