/** @jest-environment node */
import { sysOf } from '../context'
import { roomAt } from '../grid'
import { BEDTIME, MIDNIGHT } from '../time'
import { awake, type Player } from '@/test-utils/player'

/** Someone who spends an hour in a corridor, with hands like this. */
function anHourAmongPeople(hands: { germs: number; isClean: boolean }) {
  const p = awake('crowded')
  const { ship } = p.state
  const isThere = (x: number, y: number) =>
    roomAt(ship, x, y)?.kind === 'corridor'
  for (let n = 0; n < 200 && p.here() !== 'corridor'; n++) {
    p.act({ t: 'move', dir: p.toward(isThere)!.dir! })
  }
  expect(p.here()).toBe('corridor')
  p.state = {
    ...p.state,
    outbreak: 12,
    sys: {
      ...sysOf(p.state),
      sched: [],
      germs: hands.germs,
      cleanUntil: hands.isClean ? p.state.clock + 90 : 0,
    },
  }
  for (let n = 0; n < 12; n++) p.act({ t: 'wait' })
  const warnings = p.events.flatMap(e => (e.t === 'toast' ? [e.text] : []))
  return { warnings, germs: sysOf(p.state).germs }
}

describe('germs in shared rooms', () => {
  it('make themselves felt before they make anyone ill', () => {
    const { warnings, germs } = anHourAmongPeople({
      germs: 480,
      isClean: false,
    })
    expect(warnings).toContain(
      'There are more germs on your hands now than guests on this ship. Find soap.',
    )
    expect(germs).toBeGreaterThan(700)
    expect(germs).toBeLessThan(1000)
  })

  it('hardly stick to clean hands', () => {
    const { warnings, germs } = anHourAmongPeople({ germs: 0, isClean: true })
    expect(warnings).not.toContain(
      'There are more germs on your hands now than guests on this ship. Find soap.',
    )
    expect(germs).toBeLessThanOrEqual(60)
  })
})

/** What a player who stands about all evening is told about the way home. */
function lastCall(p: Player, pace: number) {
  p.state = {
    ...p.state,
    pace,
    clock: BEDTIME,
    sys: { ...sysOf(p.state), sched: [] },
  }
  while (p.state.phase !== 'ended') {
    p.act(p.state.phase === 'dialogue' ? { t: 'advance' } : { t: 'wait' })
    const call = p.events.find(
      e => e.t === 'toast' && e.text.includes('minutes to midnight'),
    )
    if (call?.t === 'toast') return { text: call.text, clock: p.state.clock }
  }
  throw new Error('Nobody called')
}

describe('the last call for bed', () => {
  it('comes at a quarter past eleven for whoever is near', () => {
    const { text } = lastCall(awake('deck'), 2)
    expect(text).toBe('45 minutes to midnight. Stay in your cabin.')
  })

  it('comes sooner when the walk is long, and says how long it takes', () => {
    const p = awake('deck')
    const bottom = p.state.ship.stairs.at(-2)!.to
    p.state = {
      ...p.state,
      player: { ...p.state.player, ...bottom },
      // Where nobody comes to ask what a guest is doing there.
      conditions: ['dark'],
      sys: { ...sysOf(p.state), darkUntil: MIDNIGHT },
    }
    const { text, clock } = lastCall(p, 1)
    const [, left, walk] = /^(\d+) minutes .* takes (\d+)\.$/.exec(text)!
    expect(Number(left)).toBeGreaterThan(45)
    expect(Number(left)).toBe(MIDNIGHT - clock)
    expect(Number(left)).toBeGreaterThanOrEqual(Number(walk) + 15)
  })
})
