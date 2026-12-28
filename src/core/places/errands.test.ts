/** @jest-environment node */
import { sysOf, type Ctx } from '../context'
import { describeTarget } from '../engine'
import { ERRANDS, errandsOf, favorViews, stepOf } from '../favors'
import { deckAt } from '../grid'
import { watchAt } from '../minute'
import { errandScenes } from './errands'
import { goalPlace } from './goal-place'
import { answerTo } from '@/test-utils/pick-lock'
import {
  awake,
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

/** What the button says about whatever the player turns to from now on. */
function promptsOf(p: Player) {
  const prompts = new Set<string | undefined>()
  p.onStep = (_, action, after) => {
    if (action.t === 'face') prompts.add(describeTarget(after))
  }
  return prompts
}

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
          `The crew on deck ${deck} knows you now. Nobody down there will report you.`,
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
    // Whoever has been to Paris may sit down and eat.
    const healed = { t: 'stat', stat: 'health', delta: 12 }
    expect(p.events).toContainEqual(healed)
  })

  it('has no time for the long answers during a countdown', () => {
    const p = dayWith('applause')
    follow(p, 'applause', 1)
    const urgent = { kind: 'wave', until: 2000 }
    const c = { s: p.state, y: { ...sysOf(p.state), urgent } }
    const { choices } = errandScenes.errand!(c as unknown as Ctx, 'applause')
    expect(choices.map(({ disabled = false }) => disabled)).toEqual([
      true,
      false,
    ])
  })

  it('can be turned down, and taken on later', () => {
    const p = dayWith('plate')
    const cook = p.npc('cook')
    const { label } = ERRANDS.plate!
    visit(p, cook, 'Not today')
    expect(errandOf(p, 'plate')).toMatchObject({ isKnown: true, step: 0 })
    const { offered, said } = visit(p, cook, 'Goodbye')
    expect(offered).toContain(label)
    expect(said).not.toContain('keeps a plate of lunch for me')
    expect(visit(p, cook, label, 'Go get the plate').said).toContain(
      'keeps a plate of lunch for me',
    )
    expect(errandOf(p, 'plate').step).toBe(1)
  })

  it.each([
    ['Take the $40', 40, 0],
    ['Say it was nothing', 0, -12],
  ])('is worth money or a good word: %s', (thanks, money, suspicion) => {
    const p = dayWith('birthday')
    follow(p, 'birthday', 1)
    p.state = { ...p.state, stats: { ...p.state.stats, suspicion: 30 } }
    const seen: GameState[] = []
    p.onStep = before => seen.push(before)
    visit(p, p.npc('engineer'), 'Give the engineer the birthday card', thanks)
    const isAsked = ({ dialogue }: GameState) =>
      dialogue?.choices.some(({ label }) => label === thanks)
    const { stats } = seen.findLast(s => isAsked(s))!
    expect(p.state.stats).toEqual({
      ...stats,
      money: stats.money + money,
      suspicion: stats.suspicion + suspicion,
    })
  })

  it.each([
    [9, false],
    [12, true],
  ])('is talked about where it is paid: deck %i', (number, isBelow) => {
    const { state } = number === 9 ? awake('deck') : onDeck(number)
    const c = { s: state, y: sysOf(state) } as unknown as Ctx
    const [, goodWord] = errandScenes.errandPaid!(c, 'manual:0').choices
    expect(goodWord!.hint!.includes('down here')).toBe(isBelow)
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
    // The other decks have not heard of it.
    const other = ship.stairs.find(({ to }) => deckAt(ship, to).number === 12)!
    expect(watchAt(p.state, other.to)).toEqual({ every: 2 })
    toStairs(p, 12)
    p.act({ t: 'interact' })
    toStairs(p, deck)
    expect(describeTarget(p.state)).toBe('Down to deck 14: they know you there')
  })

  it('is not followed by questions about who the player is', () => {
    const p = dayWith('part')
    const read = new Set<string>()
    // Enough for somebody with a clipboard, by the end of the answer.
    p.onStep = (_, __, { dialogue }) => {
      sysOf(p.state).flags.gathered = dialogue ? 23 : 0
      if (dialogue) read.add(dialogue.pages[dialogue.page]!)
    }
    follow(p, 'part')
    expect([...read].join(' ')).toContain('It fits. The light goes out.')
    expect([...read].join(' ')).not.toContain('a clipboard')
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

  it('says what to do with a thing, not how to answer it', () => {
    const p = dayWith('count')
    const prompts = promptsOf(p)
    follow(p, 'count', 2)
    expect([...prompts]).toContain('Count the barrels')
    expect([...prompts]).not.toContain('Nod at the barrel')
  })

  it('wakes up whoever has waited for it', () => {
    const p = dayWith('judy')
    follow(p, 'judy', 2)
    const npcs = p.state.ship.npcs.map(n =>
      n.id === 'lost' ? { ...n, undead: 'roaming' as const } : n,
    )
    p.state = { ...p.state, ship: { ...p.state.ship, npcs } }
    const prompts = promptsOf(p)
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
    expect(hint).toBe('Trudy is too satisfied to talk. Show them a final bill')
    // Nobody is led to a zombie with empty hands.
    const { props } = p.state.ship
    const bars = props.filter(({ kind }) => kind === 'barCounter')
    const placeWith = (bag: GameState['bag']) =>
      goalPlace({ ...state, bag }, 'judy')!
    expect(bars).toContainEqual(expect.objectContaining(placeWith([])))
    expect(p.npc('lost')).toEqual([
      expect.objectContaining(placeWith(['bills'])),
    ])
  })

  it('has another way for whoever has no fork left', () => {
    const p = dayWith('paris')
    follow(p, 'paris', 1)
    expect(viewOf(p, 'paris')!.hint).toContain('opens the door')
    p.state = { ...p.state, bag: [] }
    expect(viewOf(p, 'paris')!.hint).toContain('Try the buffet')
    const counter = goalPlace(p.state, 'paris')!
    expect(visit(p, [counter], 'Pocket a bent fork').offered).toContain(
      'Pocket a bent fork',
    )
    expect(p.state.bag).toEqual(['fork'])
    expect(stepOf(errandOf(p, 'paris'))!.npc).toBeUndefined()
  })

  it('has a shorter way for whoever is down there without a fork', () => {
    const p = dayWith('paris')
    follow(p, 'paris', 1)
    const { player, ship } = p.state
    const { to } = ship.stairs.find(q => deckAt(ship, q.to).number === 12)!
    p.state = { ...p.state, bag: [], player: { ...player, ...to } }
    expect(viewOf(p, 'paris')!.hint).toContain('or the crew mess')
    const cook = goalPlace(p.state, 'paris')!
    expect(p.npc('messcook')).toEqual([expect.objectContaining(cook)])
    // They may have an errand of their own, and that comes first.
    for (let n = 0; n < 2; n++) visit(p, [cook], 'Ask for a bent fork')
    expect(p.state.bag).toEqual(['fork'])
  })
})
