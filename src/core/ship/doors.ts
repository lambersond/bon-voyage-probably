import { CREW_ROOMS } from '../constants'
import { Retry, type Builder } from './builder'
import { PRIVATE } from './constants'
import type { Room, RoomKind } from '../types'

/** Rooms that are open to the deck, or that are the way to others. */
const DOORLESS: ReadonlySet<RoomKind> = new Set<RoomKind>([
  'corridor',
  'pool',
  'outerDeck',
])

export function cutDoors(b: Builder) {
  const halls = b.rooms.filter(q => q.kind === 'corridor')
  const hallTiles = new Set(halls.flatMap(q => b.cells(q)))
  for (const hall of halls) openHall(b, hall)
  for (const room of b.rooms) {
    if (!DOORLESS.has(room.kind)) openRoom(b, room, hallTiles)
  }
}

/** Tiles along each side of a room, with the step that leads out of it. */
function sidesOf(b: Builder, { x, y, w, h }: Room): [number[], number][] {
  return [
    [b.cells({ x, y, w, h: 1 }), -b.width],
    [b.cells({ x, y: y + h - 1, w, h: 1 }), b.width],
    [b.cells({ x, y, w: 1, h }), -1],
    [b.cells({ x: x + w - 1, y, w: 1, h }), 1],
  ]
}

/** Doors to the open deck at both ends of a corridor. */
function openHall(b: Builder, hall: Room) {
  const sides = sidesOf(b, hall)
  const ends = hall.w >= hall.h ? sides.slice(2) : sides.slice(0, 2)
  for (const [cells, out] of ends) {
    for (const i of cells) {
      if (b.tiles[i + out] === 'wall' && b.tiles[i + 2 * out] === 'deck') {
        b.tiles[i + out] = 'door'
      }
    }
  }
}

/** One or two doors, to a corridor if there is one beside the room. */
function openRoom(b: Builder, room: Room, hallTiles: ReadonlySet<number>) {
  const leadsOut = (i: number) => hallTiles.has(i) || b.tiles[i] === 'deck'
  const sides = sidesOf(b, room).map(([cells, out]) =>
    cells
      .filter(i => b.tiles[i + out] === 'wall' && leadsOut(i + 2 * out))
      .map(i => i + out),
  )
  const open = b.r.shuffle(sides.filter(s => s.length > 0))
  if (open.length === 0) throw new Retry(`no door for ${room.kind}`)
  const isInward = (side: number[]) =>
    side.some(i => b.around(i).some(n => hallTiles.has(n)))
  const best = open.toSorted(
    (p, q) => Number(isInward(q)) - Number(isInward(p)),
  )
  const staffOnly = CREW_ROOMS.has(room.kind)
  const single =
    staffOnly || room.w * room.h < 18 || room.kind === 'playerCabin'
  const isSigned = PRIVATE.has(room.kind) && room.kind !== 'cabin'
  for (const side of best.slice(0, single ? 1 : 2)) {
    b.tiles[b.r.pick(side)] = isSigned ? 'crewDoor' : 'door'
  }
}
