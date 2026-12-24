/** @jest-environment node */
import { describeTarget } from '../engine'
import { isWalkable, lockedRoomAt } from '../grid'
import { awake, type Player, type Spot } from '@/test-utils/player'
import type { RoomKind, Ship } from '../types'

const lockedRooms = ({ rooms }: Ship, kind: RoomKind) =>
  rooms.filter(r => r.kind === kind && r.locked)

/** Two people who share a locked cabin. */
const cabinMates = (ship: Ship) =>
  lockedRooms(ship, 'cabin')
    .map(({ id }) => ship.npcs.filter(n => n.roomId === id))
    .find(guests => guests.length === 2)

/** Someone aboard a ship of a certain kind. */
function aboard(fits: (ship: Ship) => boolean): Player {
  for (let n = 0; n < 200; n++) {
    const p = awake(`doors-${n}`)
    if (fits(p.state.ship)) return p
  }
  throw new Error('No ship of 200 is like that')
}

const doorsTo = ({ state }: Player, kind: RoomKind): Spot[] => {
  const { ship } = state
  return ship.tiles
    .map((_, i) => ({ x: i % ship.width, y: Math.floor(i / ship.width) }))
    .filter(({ x, y }) => lockedRoomAt(ship, x, y)?.kind === kind)
}

/** Goes there, deals with what happens on the way, and gives an answer. */
function use(p: Player, spots: Spot[], answer = '') {
  const isThere = () => {
    if (p.state.phase !== 'dialogue') return p.approach(spots)
    p.answer((_, open) => open.at(-1)!)
    return false
  }
  for (let n = 0; n < 400 && !isThere(); n++);
  const pages = p.state.dialogue?.pages ?? []
  while (p.state.dialogue) {
    p.answer((labels, open) =>
      labels.includes(answer) ? labels.indexOf(answer) : open.at(-1)!,
    )
  }
  return pages.join(' ')
}

describe('locked doors', () => {
  it('stay shut, and say so before anyone tries', () => {
    const p = aboard(ship => lockedRooms(ship, 'cabin').length > 0)
    const doors = doorsTo(p, 'cabin')
    expect(doors.length).toBeGreaterThan(0)
    expect(doors.some(({ x, y }) => isWalkable(p.state, x, y))).toBe(false)
    const prompts = new Set<string | undefined>()
    p.onStep = (_, action, after) => {
      if (action.t === 'face') prompts.add(describeTarget(after))
    }
    expect(use(p, doors)).not.toBe('')
    expect(prompts).toContain('Locked. Knock')
  })

  it('let whoever is in a cabin talk through them', () => {
    const p = aboard(({ npcs, ...ship }) => {
      const locked = lockedRooms({ npcs, ...ship }, 'cabin')
      const isIn = (id: string) => npcs.some(n => n.roomId === id)
      return locked.length > 0 && locked.every(r => isIn(r.id))
    })
    use(p, doorsTo(p, 'cabin'))
    const met = p.events.flatMap(e => (e.t === 'spoke' ? [e.npcId] : []))
    const cabins = new Set(lockedRooms(p.state.ship, 'cabin').map(r => r.id))
    expect(met).toHaveLength(1)
    expect(cabins).toContain(p.npc(met[0]!)[0]!.roomId)
  })

  it('have someone else behind them when two share a cabin', () => {
    const p = aboard(ship => cabinMates(ship) !== undefined)
    const guests = cabinMates(p.state.ship)!
    const { roomId } = guests[0]!
    const doors = doorsTo(p, 'cabin').filter(
      ({ x, y }) => lockedRoomAt(p.state.ship, x, y)?.id === roomId,
    )
    use(p, doors)
    use(p, doors)
    const met = p.events.flatMap(e => (e.t === 'spoke' ? [e.npcId] : []))
    expect(met.toSorted()).toEqual(guests.map(({ id }) => id).toSorted())
  })

  it('say where to get a sticker, which opens those of the crew', () => {
    const p = aboard(
      ship =>
        lockedRooms(ship, 'crew').length + lockedRooms(ship, 'bridge').length >
        1,
    )
    const officer = p.npc('muster')
    expect(p.towardAny(p.npc('captain'))).toBeUndefined()
    expect(use(p, doorsTo(p, 'bridge'))).toContain(officer[0]!.name)
    use(p, officer, 'Ask for a visitor sticker')
    expect(lockedRooms(p.state.ship, 'bridge')).toEqual([])
    expect(lockedRooms(p.state.ship, 'crew')).toEqual([])
    expect(p.towardAny(p.npc('captain'))).toBeDefined()
    expect(p.events).toContainEqual({ t: 'shipChanged' })
  })
})
