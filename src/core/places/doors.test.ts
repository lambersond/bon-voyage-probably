/** @jest-environment node */
import { describeTarget } from '../engine'
import { isWalkable, lockedRoomAt } from '../grid'
import { awakeOn, visit, type Player } from '@/test-utils/player'
import type { GameState, Room, RoomKind, Ship, Spot } from '../types'

const lockedRooms = ({ rooms }: Ship, kind: RoomKind) =>
  rooms.filter(r => r.kind === kind && r.locked)

/** Two people who share a locked cabin. */
const cabinMates = (ship: Ship) =>
  lockedRooms(ship, 'cabin')
    .map(({ id }) => ship.npcs.filter(n => n.roomId === id))
    .find(guests => guests.length === 2)

/** Somebody who is behind a locked door. */
const lockedIn = (ship: Ship) => {
  const cabins = new Set(lockedRooms(ship, 'cabin').map(r => r.id))
  return ship.npcs.find(n => cabins.has(n.roomId))
}

/** The locked doors to rooms that pass a test. */
function doorsTo({ state }: Player, test: (room: Room) => boolean): Spot[] {
  const { ship } = state
  return ship.tiles
    .map((_, i) => ({ x: i % ship.width, y: Math.floor(i / ship.width) }))
    .filter(({ x, y }) => {
      const room = lockedRoomAt(ship, x, y)
      return room !== undefined && test(room)
    })
}

/** Whether the stowaway sits behind a locked door today. */
const isLockedIn = ({ ship }: GameState) => {
  const { roomId } = ship.npcs.find(n => n.id === 'stowaway')!
  return ship.rooms.some(r => r.id === roomId && r.locked)
}

describe('locked doors', () => {
  it('stay shut, and say so before anyone tries', () => {
    const p = awakeOn(({ ship }) => lockedRooms(ship, 'cabin').length > 0)
    const doors = doorsTo(p, r => r.kind === 'cabin')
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
    const p = awakeOn(({ ship }) => lockedIn(ship) !== undefined)
    const { roomId } = lockedIn(p.state.ship)!
    visit(
      p,
      doorsTo(p, r => r.id === roomId),
    )
    const met = p.events.flatMap(e => (e.t === 'spoke' ? [e.npcId] : []))
    expect(met).toHaveLength(1)
    expect(p.npc(met[0]!)[0]!.roomId).toBe(roomId)
  })

  it('have someone else behind them when two share a cabin', () => {
    const p = awakeOn(({ ship }) => cabinMates(ship) !== undefined)
    const guests = cabinMates(p.state.ship)!
    const { roomId } = guests[0]!
    const doors = doorsTo(p, r => r.id === roomId)
    visit(p, doors)
    visit(p, doors)
    const met = p.events.flatMap(e => (e.t === 'spoke' ? [e.npcId] : []))
    expect(met.toSorted()).toEqual(guests.map(({ id }) => id).toSorted())
  })

  it('give away who hides behind them', () => {
    const p = awakeOn(s => isLockedIn(s))
    const { roomId } = p.npc('stowaway')[0]!
    const { said } = visit(
      p,
      doorsTo(p, r => r.id === roomId),
    )
    expect(said).toContain("somebody's holding their breath")
  })

  it('say where to get a sticker, which opens those of the crew', () => {
    const p = awakeOn(
      ({ ship }) =>
        lockedRooms(ship, 'crew').length + lockedRooms(ship, 'bridge').length >
        1,
    )
    const officer = p.npc('muster')
    expect(p.towardAny(p.npc('captain'))).toBeUndefined()
    const { said } = visit(
      p,
      doorsTo(p, r => r.kind === 'bridge'),
    )
    expect(said).toContain(officer[0]!.name)
    visit(p, officer, 'Ask for a visitor sticker')
    expect(lockedRooms(p.state.ship, 'bridge')).toEqual([])
    expect(lockedRooms(p.state.ship, 'crew')).toEqual([])
    expect(p.towardAny(p.npc('captain'))).toBeDefined()
    expect(p.events).toContainEqual({ t: 'shipChanged' })
  })
})
