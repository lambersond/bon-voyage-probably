import { FLOORS, LOCKED, PX, STAIRS, TILES, UNKNOWN, ZOMBIE } from './constants'
import {
  contains,
  deckAt,
  isZombie,
  lockedRoomAt,
  type Deck,
  type Ship,
  type Spot,
} from '@/core'
import { PALETTE } from '@/game/atlas'

/** A drop of water in one square: how far down, how far in, how wide. */
const DROP = [
  [1, 4, 2],
  [2, 4, 2],
  [3, 3, 4],
  [4, 2, 6],
  [5, 2, 6],
  [6, 2, 6],
  [7, 3, 4],
] as const

/** Rows of a square with a step of the stairs in them. */
const STEPS = [1, 4, 7] as const

/** Paints the plan of a deck, one square per tile. */
export const drawMap = (
  pen: CanvasRenderingContext2D,
  ship: Ship,
  deck: Deck,
  visited: ReadonlySet<string>,
) => {
  const { width, tiles, rooms, props, npcs, stairs } = ship
  const isHere = (spot: Spot) => deckAt(ship, spot) === deck
  const rowOf = (y: number) => (y - deck.y) * PX
  const paint = (x: number, y: number, color: string) => {
    pen.fillStyle = color
    pen.fillRect(x * PX, rowOf(y), PX, PX)
  }

  const drop = (x: number, y: number) => {
    paint(x, y, PALETTE.K)
    pen.fillStyle = PALETTE.b
    for (const [top, left, wide] of DROP) {
      pen.fillRect(x * PX + left, rowOf(y) + top, wide, 1)
    }
  }

  const zombie = (x: number, y: number) => {
    paint(x, y, PALETTE.K)
    pen.fillStyle = ZOMBIE
    pen.fillRect(x * PX + 2, rowOf(y) + 2, PX - 4, PX - 4)
  }

  const flight = (x: number, y: number) => {
    paint(x, y, PALETTE.K)
    pen.fillStyle = STAIRS
    for (const top of STEPS) pen.fillRect(x * PX + 1, rowOf(y) + top, PX - 2, 2)
  }

  const indoors = rooms.filter(
    room => isHere(room) && room.kind !== 'outerDeck' && room.kind !== 'pool',
  )
  const unknown = indoors.filter(room => !visited.has(room.id))
  const first = deck.y * width
  const rows = tiles.slice(first, first + deck.h * width)
  for (const [i, tile] of rows.entries()) {
    const x = i % width
    const y = deck.y + Math.floor(i / width)
    const isUnknown = unknown.some(r => contains(r, x, y))
    const kind = indoors.find(r => contains(r, x, y))?.kind ?? 'corridor'
    const floor = isUnknown ? UNKNOWN : FLOORS[kind]
    const own = lockedRoomAt(ship, x, y) ? LOCKED : TILES[tile]
    paint(x, y, own ?? floor)
  }
  for (const { x, y } of stairs.filter(s => isHere(s))) flight(x, y)
  for (const { kind, x, y, roomId, isBroken } of props.filter(prop =>
    isHere(prop),
  )) {
    if (unknown.some(room => room.id === roomId)) continue
    if (kind === 'puddle') paint(x, y, PALETTE.e)
    if (kind === 'iceChunk') paint(x, y, PALETTE.i)
    if (kind === 'waterFountain' && !isBroken) drop(x, y)
  }
  for (const { x, y } of npcs.filter(npc => isHere(npc) && isZombie(npc))) {
    if (!unknown.some(room => contains(room, x, y))) zombie(x, y)
  }
}
