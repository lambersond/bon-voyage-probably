/** @jest-environment node */
import { sysOf } from '../context'
import { describeTarget } from '../engine'
import { ERRANDS, errandsOf, favorViews, stepOf } from '../favors'
import { deckAt } from '../grid'
import { watchAt } from '../minute'
import { goalPlace } from './goal-place'
import { answerTo } from '@/test-utils/pick-lock'
import {
  awakeOn,
  onDeck,
  toStairs,
  visit,
  type Player,
} from '@/test-utils/player'
import { textProblems } from '@/test-utils/text-problems'
import type { GameState } from '../types'

const hasErrand = (id: string) => (s: GameState) =>
  errandsOf(s).some(e => e.id === id)

/** A day without incidents on which this errand is waiting. */
function dayWith(id: string, changes: Partial<GameState> = {}): Player {
  const p = awakeOn(hasErrand(id))
  const sys = { ...sysOf(p.state), sched: [] }
  p.state = { ...p.state, sys, ...changes }
  return p
}

const errandOf = ({ state }: Player, id: string) =>
  errandsOf(state).find(e => e.id === id)!

const knownTo = ({ state }: Player) =>
  errandsOf(state).flatMap(({ id, isKnown }) => (isKnown ? [id] : []))

const viewOf = ({ state }: Player, id: string) =>
  favorViews(state).find(f => f.id === id)

const toasts = ({ events }: Player) =>
  events.flatMap(e => (e.t === 'toast' ? [e.text] : []))

/** The first answer that is open, or whatever moves the pin. */
function firstAnswer(p: Player) {
  const { page = 0, pages = [] } = p.state.dialogue ?? {}
  const push = answerTo(pages[page] ?? '')
  p.answer((labels, open) => (push ? labels.indexOf(push) : open[0]!))
}

/** Goes wherever the arrow points, until the errand has got this far. */
function follow(p: Player, id: string, step = Infinity) {
  const problems: string[] = []
  const last = ERRANDS[id]!.steps.length
  const isDone = () => errandOf(p, id).step >= Math.min(step, last)
  for (let n = 0; n < 2000 && !(isDone() && !p.state.dialogue); n++) {
    problems.push(...textProblems(p.state))
    if (p.state.dialogue) firstAnswer(p)
    else p.approach([goalPlace(p.state, id)!])
  }
  return problems
}

describe('an errand', () => {
  it.each(Object.keys(ERRANDS))(
    'is done by whoever follows the arrow and says yes: %s',
    id => {
      const p = dayWith(id)
      const { money } = p.state.stats
      const { deck, label } = ERRANDS[id]!
      expect(follow(p, id)).toEqual([])
      expect(viewOf(p, id)).toMatchObject({ hint: '', status: 'done' })
      expect(p.state.stats.money).toBe(money + 40)
      // Even without a sticker, that is not enough for a file.
      expect(p.state.stats.suspicion).toBeLessThan(60)
      expect(p.state.bag.filter(item => item !== 'fork')).toEqual([])
      expect(toasts(p)).toEqual(
        expect.arrayContaining([
          `New on your list: ${label}.`,
          `Done: ${label}`,
          `They know you on deck ${deck} now. Nobody minds you there.`,
        ]),
      )
    },
  )

  it('needs no money, and no light', () => {
    const p = dayWith('paris', { conditions: ['dark'] })
    const { stats } = p.state
    const sys = { ...sysOf(p.state), darkUntil: 10_000 }
    p.state = { ...p.state, sys, stats: { ...stats, money: 0 } }
    follow(p, 'paris')
    expect(p.state.stats.money).toBe(40)
  })

  it('can be turned down, and taken on later', () => {
    const p = dayWith('plate')
    const cook = p.npc('cook')
    const { label } = ERRANDS.plate!
    visit(p, cook, 'Not today')
    expect(errandOf(p, 'plate')).toMatchObject({ isKnown: true, step: 0 })
    const { offered, said } = visit(p, cook, 'Goodbye')
    expect(offered).toContain(label)
    expect(said).not.toContain('keeps a plate for me')
    expect(visit(p, cook, label, 'Fetch the plate').said).toContain(
      'keeps a plate for me',
    )
    expect(errandOf(p, 'plate').step).toBe(1)
  })

  it('is worth a good word instead of money', () => {
    const p = dayWith('birthday')
    follow(p, 'birthday', 1)
    p.state = { ...p.state, stats: { ...p.state.stats, suspicion: 30 } }
    const seen: GameState[] = []
    p.onStep = before => seen.push(before)
    visit(p, p.npc('engineer'), 'Give the birthday card', 'Say it was nothing')
    const isAsked = ({ dialogue }: GameState) =>
      dialogue?.choices.some(({ label }) => label === 'Say it was nothing')
    const { stats } = seen.findLast(s => isAsked(s))!
    expect(p.state.stats).toEqual({
      ...stats,
      suspicion: stats.suspicion - 20,
    })
  })

  it('makes friends of the crew of a deck', () => {
    const p = dayWith('birthday')
    const { deck } = ERRANDS.birthday!
    follow(p, 'birthday', 1)
    const { ship } = p.state
    const spot = ship.stairs.find(({ to }) => deckAt(ship, to).number === deck)!
    expect(watchAt(p.state, spot.to)).toEqual({ every: 1 })
    follow(p, 'birthday')
    expect(watchAt(p.state, p.state.player)).toEqual({
      every: 0,
      blind: 'friends',
    })
    toStairs(p, 12)
    p.act({ t: 'interact' })
    toStairs(p, deck)
    expect(describeTarget(p.state)).toBe('Down to deck 14: they know you there')
  })

  it('is posted on the notice board, if it begins up there', () => {
    const p = awakeOn(hasErrand('form'))
    const { said } = visit(p, p.props('noticeBoard'))
    expect(said).toContain(ERRANDS.form!.notice)
    expect(knownTo(p)).toEqual(['form'])
  })

  it('is posted in the crew mess, if it begins down there', () => {
    const p = onDeck(11)
    const [, ...below] = errandsOf(p.state).map(({ id }) => id)
    const { said } = visit(p, p.props('rota', 'mess'))
    for (const id of below) expect(said).toContain(ERRANDS[id]!.notice)
    expect(knownTo(p)).toEqual(below)
  })

  it('wakes up whoever has waited for it', () => {
    const p = dayWith('judy')
    follow(p, 'judy', 2)
    const npcs = p.state.ship.npcs.map(n =>
      n.id === 'lost' ? { ...n, undead: 'roaming' as const } : n,
    )
    p.state = { ...p.state, ship: { ...p.state.ship, npcs } }
    const prompts = new Set<string | undefined>()
    p.onStep = (_, action, after) => {
      if (action.t === 'face') prompts.add(describeTarget(after))
    }
    const { said } = visit(p, p.npc('lost'), 'Give her the clean towel')
    expect([...prompts]).toContain('Give the clean towel')
    expect(said).toContain(ERRANDS.judy!.wake!)
    expect(p.npc('lost')[0]!.undead).toBe('cured')
    expect(viewOf(p, 'judy')?.status).toBe('done')
  })

  it('says what helps when whoever has asked is satisfied', () => {
    const p = dayWith('judy')
    visit(p, p.npc('lost'), 'Not today')
    const npcs = p.state.ship.npcs.map(n =>
      n.id === 'lost' ? { ...n, undead: 'roaming' as const } : n,
    )
    const state = { ...p.state, ship: { ...p.state.ship, npcs } }
    const { hint } = favorViews(state).find(f => f.id === 'judy')!
    expect(hint).toBe('Trudy is satisfied. A bill would help')
  })

  it('has another way for whoever has no fork left', () => {
    const p = dayWith('paris')
    follow(p, 'paris', 1)
    expect(viewOf(p, 'paris')!.hint).toContain('opens the door')
    p.state = { ...p.state, bag: [] }
    expect(viewOf(p, 'paris')!.hint).toContain('The buffet has forks')
    const counter = goalPlace(p.state, 'paris')!
    expect(visit(p, [counter], 'Pocket a bent fork').offered).toContain(
      'Pocket a bent fork',
    )
    expect(p.state.bag).toEqual(['fork'])
    expect(stepOf(errandOf(p, 'paris'))!.npc).toBeUndefined()
  })
})
