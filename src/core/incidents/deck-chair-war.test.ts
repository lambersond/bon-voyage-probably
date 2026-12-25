/** @jest-environment node */
import { sysOf, type Ctx } from '../context'
import { STEP } from '../grid'
import { timeAt } from '../time'
import { deckChairWar } from './deck-chair-war'
import { awake, type Player } from '@/test-utils/player'
import type { GameState, PastimeId } from '../types'

/** Someone who has just been told that a chair is taken. */
function told() {
  const p = awake('towels')
  p.state = {
    ...p.state,
    clock: timeAt(10),
    sys: {
      ...sysOf(p.state),
      lastIncident: 0,
      sched: [{ id: 'deckChairWar', from: 0, to: timeAt(18) }],
    },
  }
  for (let n = 0; n < 200; n++) {
    if (p.state.dialogue?.incident === 'deckChairWar') return p
    if (p.state.dialogue) p.answer((_, open) => open.at(-1)!)
    else p.approach(p.npc('rival'))
  }
  throw new Error('Nobody minds')
}

const pick = (p: Player, label: string) =>
  p.answer((labels, open) =>
    labels.includes(label) ? labels.indexOf(label) : open[0]!,
  )

const isReady = (s: GameState) =>
  deckChairWar.rule.ready({ s, y: sysOf(s) } as Ctx)

describe('the deck chair war', () => {
  it('leaves the winner on a deck chair', () => {
    const p = told()
    while (p.state.dialogue) pick(p, 'Move the towel and lie down')
    const { pastime, player } = p.state
    expect(pastime).toMatchObject({ id: 'deckChair', minutes: 0 })
    const [dx, dy] = STEP[player.facing]
    const chair = { x: player.x + dx, y: player.y + dy }
    expect(pastime?.at).toEqual(chair)
    expect(p.props('deckChair')).toContainEqual(expect.objectContaining(chair))
  })

  it('is over for good after a drink', () => {
    const p = told()
    const complaints = () => sysOf(p.state).followUps
    while (p.state.dialogue) pick(p, 'Move the towel and lie down')
    expect(complaints()).toHaveLength(1)
    for (let n = 0; n < 50 && !p.state.dialogue; n++) {
      p.approach(p.npc('rival'))
    }
    while (p.state.dialogue) pick(p, 'Buy them a drink')
    expect(complaints()).toEqual([])
  })

  it('is no matter for those who are not after a chair', () => {
    const p = told()
    const { state } = p
    const at = (id: PastimeId): GameState => ({
      ...state,
      pastime: { id, label: '', stop: '', at: state.player, minutes: 1 },
    })
    expect(isReady(state)).toBe(true)
    expect(isReady(at('deckChair'))).toBe(true)
    expect(isReady(at('swim'))).toBe(false)
    expect(isReady(at('railing'))).toBe(false)
    // A warning ends the pastime, but does not take them out of the water.
    const inThePool = p.tiles('pool').map(spot => ({
      ...state,
      player: { ...state.player, ...spot },
    }))
    expect(inThePool.filter(s => isReady(s))).toEqual([])
  })
})
