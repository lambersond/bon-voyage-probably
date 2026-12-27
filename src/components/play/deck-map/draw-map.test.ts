import { FLOORS, LOCKED, PX, STAIRS, UNKNOWN, ZOMBIE } from './constants'
import { drawMap } from './draw-map'
import {
  deckAt,
  lockedRoomAt,
  type Npc,
  type RoomKind,
  type Ship,
} from '@/core'
import { PALETTE } from '@/game/atlas'
import { exploringSession } from '@/test-utils/client/sessions'

const { ship } = exploringSession().getState()
const roomOf = (kind: RoomKind) => ship.rooms.find(r => r.kind === kind)!

const isInTheMiddle = (from: number, size: number) =>
  from % PX <= PX / 2 && (from % PX) + size > PX / 2

/** Draws the plan and returns the color in the middle of each square. */
const drawShip = (aboard: Ship, visited: string[], deck = 0) => {
  const colors = new Map<string, string>()
  const pen = {
    fillStyle: '',
    fillRect: (x: number, y: number, w: number, h: number) => {
      if (!isInTheMiddle(x, w) || !isInTheMiddle(y, h)) return
      const square = [x, y].map(n => Math.floor(n / PX))
      colors.set(square.join(','), pen.fillStyle)
    },
  }
  const canvas = pen as unknown as CanvasRenderingContext2D
  const { y: top } = aboard.decks[deck]!
  drawMap(canvas, aboard, aboard.decks[deck]!, new Set(visited))
  return ({ x, y }: { x: number; y: number }) => colors.get(`${x},${y - top}`)
}

const draw = (...visited: string[]) => drawShip(ship, visited)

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
    expect(draw(muster.id)(fountain)).toBe(PALETTE.b)
  })

  it('should put a deck further down at the top of its own plan', () => {
    const mess = roomOf('mess')
    const deck = ship.decks.indexOf(deckAt(ship, mess))
    const colorAt = drawShip(ship, [mess.id], deck)
    const middle = {
      x: mess.x + Math.floor(mess.w / 2),
      y: mess.y + Math.floor(mess.h / 2),
    }
    expect(deck).toBeGreaterThan(0)
    expect(colorAt(middle)).toBe(FLOORS.mess)
    const flights = ship.stairs.filter(
      s => deckAt(ship, s) === ship.decks[deck],
    )
    expect(flights.length).toBeGreaterThan(0)
    expect(flights.map(s => colorAt(s))).toEqual(flights.map(() => STAIRS))
  })

  it('should show what is out in the open from the start', () => {
    const pool = roomOf('pool')
    const fountain = ship.props.find(
      p => p.kind === 'waterFountain' && p.roomId === pool.id,
    )!
    expect(draw()(fountain)).toBe(PALETTE.b)
  })

  it('should promise no water where a fountain is out of order', () => {
    const broken = ship.props
      .filter(({ kind }) => kind === 'waterFountain')
      .map(p => ({ ...p, isBroken: true }))
    const colorAt = drawShip({ ...ship, props: broken }, [])
    const colors = broken.map(p => colorAt(p))
    expect(colors.length).toBeGreaterThan(0)
    expect(colors).not.toContain(PALETTE.b)
  })

  it('should mark zombies only, and in no room that nobody has seen', () => {
    const muster = roomOf('muster')
    const x = muster.x + muster.w - 1
    const y = muster.y + muster.h - 1
    const colorOf = (undead: Npc['undead'], ...visited: string[]) => {
      const npcs = [{ ...ship.npcs[0]!, x, y, undead }]
      return drawShip({ ...ship, npcs }, visited)({ x, y })
    }
    expect(colorOf('roaming')).toBe(UNKNOWN)
    expect(colorOf('roaming', muster.id)).toBe(ZOMBIE)
    expect(colorOf('cured', muster.id)).toBe(FLOORS.muster)
  })

  it('should mark the doors that are locked, and no others', () => {
    const colorAt = draw()
    for (let i = 0; i < ship.width * ship.decks[0]!.h; i++) {
      const x = i % ship.width
      const y = Math.floor(i / ship.width)
      expect(colorAt({ x, y }) === LOCKED).toBe(!!lockedRoomAt(ship, x, y))
    }
  })
})
