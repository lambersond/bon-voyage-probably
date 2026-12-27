/** @jest-environment node */
import { sysOf } from '../context'
import { STEP } from '../grid'
import { BROKEN, GIFTS, LYING_AROUND } from './constants'
import { ERRANDS, errandsWith } from './errands'
import { favorsOf, fitting, noteOf, purposesOf, wishSign } from './favors'
import { awakeOn, visit, type Player } from '@/test-utils/player'
import type { GameState } from '../types'
import type { Use } from './types'

/** The same moment, with every favor on the list or none of them. */
const knowing = (s: GameState, isKnown: boolean): GameState => ({
  ...s,
  sys: {
    ...sysOf(s),
    favors: favorsOf(s).map(favor => ({ ...favor, isKnown })),
  },
})

/** Somebody whose cabin mate would like something. */
const besideMate = () =>
  awakeOn(s => favorsOf(s).some(f => f.id === 'mateGifts'))

/** How often the mate has called out by now, and a few minutes later. */
const callsOf = (p: Player) => {
  const count = () =>
    p.events.filter(
      e => e.t === 'toast' && e.text.includes(GIFTS.mateGifts!.call),
    ).length
  const before = count()
  for (let n = 0; n < 5; n++) p.act({ t: 'wait' })
  return [before, count()]
}

describe('callOut', () => {
  it('says what somebody near would like, once, but not at once', () => {
    expect(callsOf(besideMate())).toEqual([0, 1])
  })

  it('says what somebody would like to have done below', () => {
    const p = awakeOn(s => errandsWith(s, 'cook').length > 0)
    const [cook] = p.npc('cook')
    const [dx, dy] = STEP[cook!.facing]
    const { player } = p.state
    const [x, y] = [cook!.x + dx, cook!.y + dy]
    p.state = { ...p.state, player: { ...player, x, y } }
    for (let n = 0; n < 5; n++) p.act({ t: 'wait' })
    const { call } = ERRANDS[errandsWith(p.state, 'cook')[0]!.id]!
    const calls = p.events.filter(e => e.t === 'toast' && e.text.includes(call))
    expect(calls).toHaveLength(1)
  })

  it('leaves alone whoever is in a hurry', () => {
    const p = besideMate()
    const urgent = { kind: 'toilet', until: p.state.clock + 20 }
    p.state = { ...p.state, sys: { ...sysOf(p.state), urgent } }
    expect(callsOf(p)).toEqual([0, 0])
  })
})

describe('fitting', () => {
  it('puts what was really lost before what only does the same', () => {
    const { state } = awakeOn(s => favorsOf(s)[0]!.id === 'towel')
    const packed: GameState = { ...state, bag: ['pillow', 'tape', 'towel'] }
    expect(fitting(packed, favorsOf(state)[0]!)).toEqual(['towel', 'pillow'])
  })
})

describe('wishSign', () => {
  const { state } = awakeOn(s => favorsOf(s)[0]!.id === 'towel')
  const rival = state.ship.npcs.find(n => n.id === 'rival')!

  it('asks, until the wish has been heard', () => {
    expect(wishSign(knowing(state, false), rival)).toBe('asks')
    expect(wishSign(knowing(state, true), rival)).toBeUndefined()
  })

  it('asks for errands as well', () => {
    const p = awakeOn(s => errandsWith(s, 'cook').length > 0)
    const [cook] = p.npc('cook')
    expect(wishSign(p.state, cook!)).toBe('asks')
    visit(p, [cook!], 'Not today')
    expect(wishSign(p.state, cook!)).toBeUndefined()
    // Once it has begun, there is a sign over whoever comes next.
    const { errands, ...sys } = sysOf(p.state)
    const { id } = errandsWith(p.state, 'cook')[0]!
    const next = errands.map(e => (e.id === id ? { ...e, step: 1 } : e))
    const s = { ...p.state, sys: { ...sys, errands: next } }
    const helper = ERRANDS[id]!.steps[1]!.npc
    const npc = s.ship.npcs.find(n => n.id === helper)!
    expect(wishSign(s, npc)).toBe('waits')
  })

  it('waits for what is in the bag, even as a zombie', () => {
    const found: GameState = { ...knowing(state, true), bag: ['towel'] }
    const zombie = { ...rival, undead: 'roaming' as const }
    expect(wishSign(found, rival)).toBe('waits')
    expect(wishSign(found, zombie)).toBe('waits')
    expect(wishSign(knowing(state, false), zombie)).toBeUndefined()
  })

  it('has nothing to do with people who want nothing', () => {
    const cook = state.ship.npcs.find(n => n.id === 'cook')!
    expect(wishSign({ ...state, bag: ['towel'] }, cook)).toBeUndefined()
  })
})

describe('what the bag says', () => {
  const { state } = awakeOn(s => favorsOf(s)[0]!.cabinId !== undefined)
  const [lost] = favorsOf(state)

  it('is which door the keys are for', () => {
    const cabin = state.ship.rooms.find(r => r.id === lost!.cabinId)!
    expect(noteOf(state, 'keys')).toContain(`The tag says ${cabin.name}.`)
  })

  it('is what a thing would do for, once that is on the list', () => {
    expect(purposesOf(knowing(state, false), 'keys')).toEqual([])
    expect(purposesOf(knowing(state, true), 'keys')).toEqual([
      expect.stringMatching(/keys$/),
    ])
    expect(purposesOf(knowing(state, true), 'jacket')).toEqual([])
  })

  it('may be two things, and then the player decides', () => {
    const { state: torn } = awakeOn(s => {
      const [, broken, gifts] = favorsOf(s)
      return gifts!.wants.includes(broken!.wants[0]!)
    })
    const { id, wants } = favorsOf(torn)[1]!
    const [item] = LYING_AROUND[wants[0] as Use]
    expect(purposesOf(knowing(torn, true), item)).toEqual([
      BROKEN[id]!.label,
      'Get gifts for back home',
    ])
  })
})
