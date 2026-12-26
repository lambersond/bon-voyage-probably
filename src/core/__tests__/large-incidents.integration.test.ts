/** @jest-environment node */
import { howFar } from '../incidents/utils'
import {
  createGame,
  isZombie,
  step,
  type GameEvent,
  type GameState,
} from '@/core'
import { playDay, SENSIBLE } from '@/test-utils/bot'
import { LAZY, reach, type Plan } from '@/test-utils/plans'
import { Player } from '@/test-utils/player'

const isSaved = (p: Player) =>
  p.events.some(e => e.t === 'incident' && e.id === 'iceberg') &&
  p.state.result!.outcome === 'survived'

const isLastCall = (e: GameEvent) =>
  e.t === 'toast' && e.text.startsWith('Five minutes left')

/** How long the walk to where the countdown leads takes. */
function minutesThere(state: GameState) {
  const { target } = state.urgent!
  const way = new Player(state).toward(
    (x, y) => x === target?.x && y === target.y,
  )
  return Math.ceil(way!.steps / state.pace)
}

const withoutZombies = (state: GameState): GameState => {
  const { ship } = state
  const npcs = ship.npcs.filter(npc => !isZombie(npc))
  return { ...state, ship: { ...ship, npcs } }
}

describe('large incidents', () => {
  it('saves those who are late for the iceberg in a life jacket', () => {
    const plan: Plan = [{ ...LAZY, jacket: true }, { deaf: true }]
    expect(reach(plan, isSaved)).toBe(true)
  })

  it('says how far the muster station is, and gives enough time', () => {
    const wrong: string[] = []
    let met = 0
    for (let i = 0; i < 150; i++) {
      const p = new Player(createGame(`berg-${i}`))
      p.onStep = (before, _, after) => {
        const { urgent } = after
        if (!urgent || before.urgent) return
        if (!urgent.label.startsWith('Get to ')) return
        if (urgent.label.includes('toilet')) return
        const { hint } = before.dialogue!.choices[0]!
        const straight = minutesThere(withoutZombies(after))
        const isTold = hint?.startsWith(`It is ${howFar(straight)}.`)
        const isInTime = minutesThere(after) <= urgent.minutesLeft
        if (!isTold || !isInTime) wrong.push(`berg-${i}`)
        met++
      }
      playDay(p, SENSIBLE, i + 1)
    }
    expect(wrong).toEqual([])
    expect(met).toBeGreaterThan(50)
  })

  it('gives the last call in time, or not at all', () => {
    let waves = 0
    let calls = 0
    for (let i = 0; i < 40; i++) {
      const p = new Player(createGame(`wave-${i}`))
      p.onStep = (_, __, after) => {
        const { dialogue } = after
        if (dialogue?.incident !== 'rogueWave' || dialogue.page === 0) return
        waves++
        // Some of these answers let all the minutes pass at once.
        for (const n of dialogue.choices.keys()) {
          const { state, events } = step(after, { t: 'choose', i: n })
          if (!state.urgent) expect(events.some(e => isLastCall(e))).toBe(false)
        }
      }
      playDay(p, SENSIBLE, i + 1)
      calls += p.events.filter(e => isLastCall(e)).length
    }
    expect(waves).toBeGreaterThan(10)
    expect(calls).toBeGreaterThan(10)
  })

  it('leaves the player a way to the necessities', () => {
    // Nothing the rules add to the ship may block a path.
    const stuck: string[] = []
    for (let i = 0; i < 40; i++) {
      const p = new Player(createGame(`stuck-${i}`))
      p.onStep = (before, _, after) => {
        if (after.ship === before.ship) return
        const q = new Player(after)
        for (const kind of ['toilet', 'bed', 'sink'] as const) {
          if (!q.towardAny(q.props(kind))) stuck.push(`stuck-${i}: ${kind}`)
        }
      }
      playDay(p, SENSIBLE, i + 1)
    }
    expect(stuck).toEqual([])
  })
})
