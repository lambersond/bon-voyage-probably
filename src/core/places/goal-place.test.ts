/** @jest-environment node */
import { sysOf } from '../context'
import { drawGoals } from '../goals'
import { GOALS } from '../goals/constants'
import { lockedRoomAt, roomKindAt, tileAt } from '../grid'
import { goalPlace } from './goal-place'
import { awake, settleDown } from '@/test-utils/player'
import type { GameState } from '../types'

/** Someone with everything to do. In this ship, some passengers lock doors. */
function eager() {
  const p = awake('lead-1')
  const [goal] = drawGoals('lead-1', p.state.ship)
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
