import { FLOORS, PX, TILES } from './constants'
import { contains, type Ship } from '@/core'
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
  { width, tiles, rooms, props }: Ship,
  visited: ReadonlySet<string>,
) => {
  const paint = (x: number, y: number, color: string) => {
    pen.fillStyle = color
    pen.fillRect(x * PX, y * PX, PX, PX)
  }
  const hatch = (x: number, y: number) => {
    pen.fillStyle = 'rgb(28 26 51 / 24%)'
    for (let n = 0; n < PX; n++) {
      pen.fillRect(x * PX + n, y * PX + ((n + x + y) % 5) * 2, 1, 2)
    }
  }

  const drop = (x: number, y: number) => {
    paint(x, y, PALETTE.K)
    pen.fillStyle = PALETTE.b
    for (const [top, left, wide] of DROP) {
      pen.fillRect(x * PX + left, y * PX + top, wide, 1)
    }
  }

  const named = rooms.filter(
    room => room.kind !== 'outerDeck' && room.kind !== 'pool',
  )
  for (const [i, tile] of tiles.entries()) {
    const x = i % width
    const y = Math.floor(i / width)
    const room = named.find(r => contains(r, x, y))
    const own = TILES[tile]
    paint(x, y, own ?? FLOORS[room?.kind ?? 'corridor'])
    // Hatched until the player has been inside.
    if (room && !own && !visited.has(room.id)) hatch(x, y)
  }
  for (const { kind, x, y } of props) {
    if (kind === 'puddle') paint(x, y, PALETTE.e)
    if (kind === 'iceChunk') paint(x, y, PALETTE.i)
    if (kind === 'waterFountain') drop(x, y)
  }
}
