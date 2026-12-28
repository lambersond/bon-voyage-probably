/** @jest-environment node */
import { drawGoals } from './goals'
import { awake } from '@/test-utils/player'

/** A few lists for the day, in the same ship. */
const SEEDS = Array.from({ length: 20 }, (_, n) => `list-${n}`)

describe('the list for the day', () => {
  it.each([
    [true, /^The Bridge, with a visitor sticker from Officer \w+, by 5:00 PM$/],
    [false, /^The Bridge, by 5:00 PM$/],
  ])(
    'says how to get to the captain, locked away or not: %s',
    (locked, hint) => {
      const { ship } = awake('lead-1').state
      const rooms = ship.rooms.map(room =>
        room.kind === 'bridge' ? { ...room, locked } : room,
      )
      const goals = SEEDS.flatMap(seed => drawGoals(seed, { ...ship, rooms }))
      expect(goals.find(({ id }) => id === 'captain')!.hint).toMatch(hint)
    },
  )
})
