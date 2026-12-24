import { FLOORS, LOCKED, PX, UNKNOWN } from './constants'
import { drawMap } from './draw-map'
import { lockedRoomAt, type RoomKind } from '@/core'
import { PALETTE } from '@/game/atlas'
import { exploringSession } from '@/test-utils/client/sessions'

const { ship } = exploringSession().getState()
const roomOf = (kind: RoomKind) => ship.rooms.find(r => r.kind === kind)!

/** Draws the plan and returns the last color of each whole square. */
const draw = (...visited: string[]) => {
  const colors = new Map<string, string>()
  const pen = {
    fillStyle: '',
    fillRect: (x: number, y: number, w: number) => {
      if (w === PX) colors.set(`${x / PX},${y / PX}`, pen.fillStyle)
    },
  }
  drawMap(pen as unknown as CanvasRenderingContext2D, ship, new Set(visited))
  return ({ x, y }: { x: number; y: number }) => colors.get(`${x},${y}`)
}

describe('components/play/deck-map/draw-map', () => {
  it('should give away a room only once it was seen', () => {
    const muster = roomOf('muster')
    const fountain = ship.props.find(
      p => p.kind === 'waterFountain' && p.roomId === muster.id,
    )!
    const corner = {
      x: muster.x + muster.w - 1,
      y: muster.y + muster.h - 1,
    }
    expect(draw()(corner)).toBe(UNKNOWN)
    expect(draw()(fountain)).toBe(UNKNOWN)
    expect(draw(muster.id)(corner)).toBe(FLOORS.muster)
    expect(draw(muster.id)(fountain)).toBe(PALETTE.K)
  })

  it('should show what is out in the open from the start', () => {
    const pool = roomOf('pool')
    const fountain = ship.props.find(
      p => p.kind === 'waterFountain' && p.roomId === pool.id,
    )!
    expect(draw()(fountain)).toBe(PALETTE.K)
  })

  it('should mark the doors that are locked, and no others', () => {
    const colorAt = draw()
    for (const i of ship.tiles.keys()) {
      const x = i % ship.width
      const y = Math.floor(i / ship.width)
      expect(colorAt({ x, y }) === LOCKED).toBe(!!lockedRoomAt(ship, x, y))
    }
  })
})
