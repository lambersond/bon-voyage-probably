/** @jest-environment node */
import { sysOf, type Ctx } from '../context'
import { rearrange } from './unsinkable'
import { awake } from '@/test-utils/player'

describe('the chairs on an unsinkable ship', () => {
  it('can be moved, even while people are up and about', () => {
    const p = awake('deck')
    const { state } = p
    const [chair] = p.props('deckChair')
    const beside = p
      .tiles('deck')
      .find(({ x, y }) => Math.abs(x - chair!.x) + Math.abs(y - chair!.y) === 2)
    const npcs = state.ship.npcs.map(({ x, y, ...npc }) =>
      npc.id === 'chairman'
        ? { ...npc, ...state.player, home: { x, y } }
        : { ...npc, x, y },
    )
    const ship = { ...state.ship, npcs }
    const player = { ...state.player, ...beside }
    const c = {
      s: { ...state, ship, player, stats: { ...state.stats } },
      y: sysOf(state),
      ev: [],
    } as unknown as Ctx
    rearrange(c)
    expect(c.s.ship.props).not.toEqual(ship.props)
    expect(c.s.ship.npcs).toEqual(npcs)
  })
})
