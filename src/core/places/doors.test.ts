/** @jest-environment node */
import { describeTarget } from '../engine'
import { isWalkable, lockedRoomAt } from '../grid'
import { awakeOn, visit, type Player } from '@/test-utils/player'
import type { RoomKind, Ship, Spot } from '../types'

const lockedRooms = ({ rooms }: Ship, kind: RoomKind) =>
  rooms.filter(r => r.kind === kind && r.locked)

/** Two people who share a locked cabin. */
const cabinMates = (ship: Ship) =>
  lockedRooms(ship, 'cabin')
    .map(({ id }) => ship.npcs.filter(n => n.roomId === id))
    .find(guests => guests.length === 2)

const doorsTo = ({ state }: Player, kind: RoomKind): Spot[] => {
  const { ship } = state
  return ship.tiles
    .map((_, i) => ({ x: i % ship.width, y: Math.floor(i / ship.width) }))
    .filter(({ x, y }) => lockedRoomAt(ship, x, y)?.kind === kind)
}

describe('locked doors', () => {
  it('stay shut, and say so before anyone tries', () => {
    const p = awakeOn(({ ship }) => lockedRooms(ship, 'cabin').length > 0)
    const doors = doorsTo(p, 'cabin')
    expect(doors.length).toBeGreaterThan(0)
    expect(doors.some(({ x, y }) => isWalkable(p.state, x, y))).toBe(false)
    const prompts = new Set<string | undefined>()
    p.onStep = (_, action, after) => {
      if (action.t === 'face') prompts.add(describeTarget(after))
    }
    expect(visit(p, doors).said).not.toBe('')
    expect(prompts).toContain('Locked. Knock')
  })

  it('let whoever is in a cabin talk through them', () => {
    const p = awakeOn(({ ship }) => {
      const locked = lockedRooms(ship, 'cabin')
      const isIn = (id: string) => ship.npcs.some(n => n.roomId === id)
      return locked.length > 0 && locked.every(r => isIn(r.id))
    })
    visit(p, doorsTo(p, 'cabin'))
    const met = p.events.flatMap(e => (e.t === 'spoke' ? [e.npcId] : []))
    const cabins = new Set(lockedRooms(p.state.ship, 'cabin').map(r => r.id))
    expect(met).toHaveLength(1)
    expect(cabins).toContain(p.npc(met[0]!)[0]!.roomId)
  })

  it('have someone else behind them when two share a cabin', () => {
    const p = awakeOn(({ ship }) => cabinMates(ship) !== undefined)
    const guests = cabinMates(p.state.ship)!
    const { roomId } = guests[0]!
    const doors = doorsTo(p, 'cabin').filter(
      ({ x, y }) => lockedRoomAt(p.state.ship, x, y)?.id === roomId,
    )
    visit(p, doors)
    visit(p, doors)
    const met = p.events.flatMap(e => (e.t === 'spoke' ? [e.npcId] : []))
    expect(met.toSorted()).toEqual(guests.map(({ id }) => id).toSorted())
  })

  it('say where to get a sticker, which opens those of the crew', () => {
    const p = awakeOn(
      ({ ship }) =>
        lockedRooms(ship, 'crew').length + lockedRooms(ship, 'bridge').length >
        1,
    )
    const officer = p.npc('muster')
    expect(p.towardAny(p.npc('captain'))).toBeUndefined()
    const { said } = visit(p, doorsTo(p, 'bridge'))
    expect(said).toContain(officer[0]!.name)
    visit(p, officer, 'Ask for a visitor sticker')
    expect(lockedRooms(p.state.ship, 'bridge')).toEqual([])
    expect(lockedRooms(p.state.ship, 'crew')).toEqual([])
    expect(p.towardAny(p.npc('captain'))).toBeDefined()
    expect(p.events).toContainEqual({ t: 'shipChanged' })
  })
})
