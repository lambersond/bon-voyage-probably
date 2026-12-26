/** @jest-environment node */
import { sysOf, type Ctx } from '../context'
import { STEP } from '../grid'
import { timeAt } from '../time'
import { deckChairWar } from './deck-chair-war'
import { awake, type Player } from '@/test-utils/player'
import type { GameState, Npc, PastimeId } from '../types'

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

const lieDown = (p: Player) => {
  while (p.state.dialogue) pick(p, 'Move the towel and lie down')
  return p.state
}

const isReady = (s: GameState) =>
  deckChairWar.rule.ready({ s, y: sysOf(s) } as Ctx)

describe('the deck chair war', () => {
  it('leaves the winner on a deck chair', () => {
    const p = told()
    const { pastime, player } = lieDown(p)
    expect(pastime).toMatchObject({ id: 'deckChair', minutes: 0 })
    const [dx, dy] = STEP[player.facing]
    const chair = { x: player.x + dx, y: player.y + dy }
    expect(pastime?.at).toEqual(chair)
    expect(p.props('deckChair')).toContainEqual(expect.objectContaining(chair))
  })

  it('is not won on a chair that is out of order', () => {
    const { x, y } = lieDown(told()).pastime!.at
    const p = told()
    const { ship } = p.state
    const props = ship.props.map(q =>
      q.x === x && q.y === y ? { ...q, isBroken: true } : q,
    )
    p.state = { ...p.state, ship: { ...ship, props } }
    expect(lieDown(p).pastime?.at).not.toEqual({ x, y })
  })

  it('leaves nobody under the winner', () => {
    const { x, y } = lieDown(told()).player
    const p = told()
    const { ship } = p.state
    const zombie: Npc = { ...ship.npcs[0]!, x, y, undead: 'roaming' }
    p.state = { ...p.state, ship: { ...ship, npcs: [zombie] } }
    const { player, ship: after } = lieDown(p)
    expect(player).toMatchObject({ x, y })
    expect(after.npcs[0]).not.toMatchObject({ x, y })
  })

  it('is over for good after a drink', () => {
    const p = told()
    const complaints = () => sysOf(p.state).followUps
    lieDown(p)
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
