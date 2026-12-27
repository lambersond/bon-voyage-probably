/** @jest-environment node */
import { doorsTo } from '../grid'
import { favorViews, type GameState } from '@/core'
import { EXPERT, playDay, type Script } from '@/test-utils/bot'
import { playMany } from '@/test-utils/tally'

/** Nothing on their mind but what others would like, wherever it leads. */
const DARING = { ...EXPERT, goals: false, helps: true, dares: true }

/** From here on, two of the crew come for a talk. */
const FILE = 60

describe('errands below deck', () => {
  const left: string[] = []
  const peaks: number[] = []
  const tally = playMany(40, (p, i) => {
    let peak = 0
    p.onStep = (_, __, { stats }) => {
      peak = Math.max(peak, stats.suspicion)
    }
    playDay(p, DARING, i + 1)
    peaks.push(peak)
    const done = favorViews(p.state).filter(f => f.status === 'done')
    if (done.length !== 6) left.push(p.state.seed)
  })

  it('can all be done in a day, and the favors too, by following the list', () => {
    expect(left).toEqual([])
  })

  it('cost nobody their life, and get nobody into real trouble', () => {
    expect(tally.survived).toBe(tally.runs)
    expect(Math.max(...peaks)).toBeLessThan(FILE)
  })

  it('come with proper text and sums only', () => {
    expect(tally.problems).toEqual([])
  })
})

/** The doors that nobody would open to somebody without a fork. */
function lockedDoors({ ship }: GameState) {
  const { npcs, rooms, width } = ship
  return rooms
    .filter(
      ({ id, kind, locked }) =>
        locked && !(kind === 'cabin' && npcs.some(n => n.roomId === id)),
    )
    .flatMap(({ id }) => doorsTo(ship, id))
    .map(at => ({ x: at % width, y: Math.floor(at / width) }))
}

/** Opens every door there is until the evening, and takes what is there. */
const BURGLAR: Script = {
  prefer: ['Open the safe', 'Put them on', 'Take the $', 'Read the fire plan'],
  errands: [
    {
      when: ({ state }) => !state.bag.includes('fork'),
      targets: p =>
        lockedDoors(p.state).length > 0 ? p.props('buffetCounter') : [],
      label: 'Pocket a bent fork',
    },
    {
      when: ({ state }) => state.clock < 1200,
      targets: p => lockedDoors(p.state),
      label: 'Pick the lock',
    },
  ],
}

describe('picking every lock', () => {
  const opened: number[] = []
  const peaks: number[] = []
  const tally = playMany(20, (p, i) => {
    const before = lockedDoors(p.state).length
    let peak = 0
    p.onStep = (_, __, { stats }) => {
      peak = Math.max(peak, stats.suspicion)
    }
    playDay(p, { ...EXPERT, goals: false }, i + 1, BURGLAR)
    peaks.push(peak)
    opened.push(before - lockedDoors(p.state).length)
  })

  it('takes a day, and is noticed', () => {
    expect(Math.min(...opened)).toBeGreaterThan(5)
    const inTrouble = peaks.filter(peak => peak >= FILE)
    expect(inTrouble.length).toBeGreaterThan(tally.runs / 2)
  })

  it('is no way to get rich, or killed', () => {
    expect(tally.survived).toBe(tally.runs)
    expect(tally.medianScore).toBeLessThan(900)
  })

  it('comes with proper text and sums only', () => {
    expect(tally.problems).toEqual([])
  })
})
