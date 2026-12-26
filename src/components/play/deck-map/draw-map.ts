import { FLOORS, LOCKED, PX, TILES, UNKNOWN, ZOMBIE } from './constants'
import { contains, isZombie, lockedRoomAt, type Ship } from '@/core'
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

/** Paints the plan of the ship, one square per tile. */
export const drawMap = (
  pen: CanvasRenderingContext2D,
  ship: Ship,
  visited: ReadonlySet<string>,
) => {
  const { width, tiles, rooms, props, npcs } = ship
  const paint = (x: number, y: number, color: string) => {
    pen.fillStyle = color
    pen.fillRect(x * PX, y * PX, PX, PX)
  }

  const drop = (x: number, y: number) => {
    paint(x, y, PALETTE.K)
    pen.fillStyle = PALETTE.b
    for (const [top, left, wide] of DROP) {
      pen.fillRect(x * PX + left, y * PX + top, wide, 1)
    }
  }

  const zombie = (x: number, y: number) => {
    paint(x, y, PALETTE.K)
    pen.fillStyle = ZOMBIE
    pen.fillRect(x * PX + 2, y * PX + 2, PX - 4, PX - 4)
  }

  const indoors = rooms.filter(
    room => room.kind !== 'outerDeck' && room.kind !== 'pool',
  )
  const unknown = indoors.filter(room => !visited.has(room.id))
  for (const [i, tile] of tiles.entries()) {
    const x = i % width
    const y = Math.floor(i / width)
    const isUnknown = unknown.some(r => contains(r, x, y))
    const kind = indoors.find(r => contains(r, x, y))?.kind ?? 'corridor'
    const floor = isUnknown ? UNKNOWN : FLOORS[kind]
    const own = lockedRoomAt(ship, x, y) ? LOCKED : TILES[tile]
    paint(x, y, own ?? floor)
  }
  for (const { kind, x, y, roomId, isBroken } of props) {
    if (unknown.some(room => room.id === roomId)) continue
    if (kind === 'puddle') paint(x, y, PALETTE.e)
    if (kind === 'iceChunk') paint(x, y, PALETTE.i)
    if (kind === 'waterFountain' && !isBroken) drop(x, y)
  }
  for (const { x, y } of npcs.filter(npc => isZombie(npc))) {
    if (!unknown.some(room => contains(room, x, y))) zombie(x, y)
  }
}
