/** @jest-environment node */
import { sysOf } from '../context'
import { drawGoals } from '../goals'
import { GOALS } from '../goals/constants'
import { lockedRoomAt, roomKindAt, tileAt } from '../grid'
import { goalPlace } from './goal-place'
import { awake, outbreak, settleDown } from '@/test-utils/player'
import type { GameState } from '../types'

/** Someone with everything to do. In this ship, some passengers lock doors. */
function eager(seed = 'lead-1') {
  const p = awake(seed)
  const [goal] = drawGoals(seed, p.state.ship)
  const goals = GOALS.map(({ id }) => ({ ...goal!, id }))
  p.state = { ...p.state, goals }
  return p
}

/** After a talk with everyone who passes the test. */
function having(
  state: GameState,
  met: (npc: GameState['ship']['npcs'][number]) => boolean,
): GameState {
  const ids = state.ship.npcs.filter(n => met(n)).map(n => n.id)
  return { ...state, sys: { ...sysOf(state), met: ids } }
}

describe('the place for a goal', () => {
  it('is nowhere for a goal that is over', () => {
    const { state } = eager()
    const goals = state.goals.map(g => ({ ...g, status: 'done' as const }))
    for (const { id } of GOALS) {
      expect(goalPlace(state, id)).toBeDefined()
      expect(goalPlace({ ...state, goals }, id)).toBeUndefined()
    }
  })

  it('is nowhere for someone who is at it already', () => {
    const swimmer = eager()
    settleDown(swimmer, 'swim')
    expect(goalPlace(swimmer.state, 'swim')).toBeUndefined()
    const { x, y } = goalPlace(swimmer.state, 'laps')!
    expect(tileAt(swimmer.state.ship, x, y)).toBe('deck')

    const watcher = eager()
    settleDown(watcher, 'railing')
    expect(goalPlace(watcher.state, 'sunset')).toBeUndefined()
    expect(goalPlace(watcher.state, 'laps')).toBeUndefined()
  })

  it('is never something that is out of order', () => {
    const { state } = eager()
    const { ship } = state
    const { x, y } = goalPlace(state, 'stretch')!
    const props = ship.props.map(p =>
      p.x === x && p.y === y ? { ...p, isBroken: true } : p,
    )
    const next = goalPlace({ ...state, ship: { ...ship, props } }, 'stretch')
    expect(next).not.toEqual({ x, y })
  })

  it('is never under something, for a walk on the deck', () => {
    // Three deck chairs touch the pool of this ship, and a fountain is near.
    const { state } = eager('under-43')
    const { props, tiles, width } = state.ship
    for (const [i, tile] of tiles.entries()) {
      if (tile !== 'pool') continue
      const player = { ...state.player, x: i % width, y: Math.floor(i / width) }
      const spot = goalPlace({ ...state, player }, 'laps')!
      expect(props.some(p => p.x === spot.x && p.y === spot.y)).toBe(false)
    }
  })

  it('is not where someone stands, for a walk on the deck', () => {
    const { state } = eager()
    const { npcs } = state.ship
    const spot = goalPlace(state, 'laps')!
    const inTheWay = npcs.map(n => (n === npcs[0] ? { ...n, ...spot } : n))
    const ship = { ...state.ship, npcs: inTheWay }
    expect(goalPlace({ ...state, ship }, 'laps')).not.toEqual(spot)
  })

  it('is nowhere after a talk with all the passengers, or all the crew', () => {
    const { state } = eager()
    const passengersMet = having(state, n => !n.staff)
    expect(goalPlace(passengersMet, 'gossip')).toBeUndefined()
    expect(goalPlace(passengersMet, 'crew')).toBeDefined()
    const crewMet = having(state, n => n.staff)
    expect(goalPlace(crewMet, 'crew')).toBeUndefined()
    expect(goalPlace(crewMet, 'gossip')).toBeDefined()
  })

  it('is never in the restricted area, where somebody hides', () => {
    const { state } = eager()
    const met = having(state, n => n.id !== 'stowaway')
    expect(goalPlace(met, 'gossip')).toBeUndefined()
  })

  it('is the bar, and with the bills in hand, the nearest zombie', () => {
    const { state } = outbreak('lead-1')
    const { props, npcs } = state.ship
    const bar = goalPlace(state, 'bills')
    expect(props.find(p => p.x === bar?.x && p.y === bar.y)?.kind).toBe(
      'barCounter',
    )
    const guest = goalPlace({ ...state, bag: ['bills'] }, 'bills')
    expect(npcs.find(n => n.x === guest?.x && n.y === guest.y)?.undead).toBe(
      'roaming',
    )
  })

  it('is never a zombie, for a chat', () => {
    const { state } = outbreak('lead-1')
    const { goals } = eager().state
    const met = having({ ...state, goals }, n => !n.undead)
    expect(goalPlace(met, 'gossip')).toBeUndefined()
  })

  it('is the door for a passenger behind a locked one', () => {
    const { state } = eager()
    const isShut = (roomId: string) =>
      state.ship.rooms.some(r => r.id === roomId && r.locked)
    const { x, y } = goalPlace(
      having(state, n => !isShut(n.roomId)),
      'gossip',
    )!
    expect(lockedRoomAt(state.ship, x, y)?.kind).toBe('cabin')
  })

  it('is never in a room for the crew only, except for the captain', () => {
    const { state } = eager()
    const { npcs, rooms } = state.ship
    const ship = {
      ...state.ship,
      rooms: rooms.map(r => ({ ...r, locked: false })),
    }
    const open = { ...state, ship }
    const met = having(open, n => roomKindAt(ship, n.x, n.y) !== 'crew')
    expect(npcs.some(n => roomKindAt(ship, n.x, n.y) === 'crew')).toBe(true)
    expect(goalPlace(met, 'crew')).toBeUndefined()
    const { x, y } = goalPlace(open, 'captain')!
    expect(roomKindAt(ship, x, y)).toBe('bridge')
  })
})
