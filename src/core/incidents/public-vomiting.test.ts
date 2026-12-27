/** @jest-environment node */
import { sysOf } from '../context'
import { roomKindAt } from '../grid'
import { onDeck, toStairs, type Player } from '@/test-utils/player'

const SCHED = [{ id: 'publicVomiting' as const, from: 0, to: 2000 }]

/** Whether somebody is sick ahead of a walk to the stairs, all of the way. */
function isHeldUp(p: Player, stairs: number) {
  p.state = {
    ...p.state,
    sys: { ...sysOf(p.state), sched: SCHED, lastIncident: 0 },
  }
  const { ship } = p.state
  let halls = 0
  p.onStep = (_before, _action, { player }) => {
    if (roomKindAt(ship, player.x, player.y) === 'corridor') halls++
  }
  try {
    toStairs(p, stairs)
  } catch {
    return p.state.dialogue?.incident === 'publicVomiting'
  }
  expect(halls).toBeGreaterThan(3)
  return false
}

describe('somebody who is sick in the corridor', () => {
  it('is never in one that is the only way', () => {
    expect(isHeldUp(onDeck(10), 11)).toBe(false)
  })
})
