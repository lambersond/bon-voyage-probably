/** @jest-environment node */
import { sysOf } from '../context'
import { describeTarget } from '../engine'
import { favorsOf, favorViews, GIFTS, LOST } from '../favors'
import { lockedRoomAt } from '../grid'
import { inText } from '../items'
import { goalPlace } from './goal-place'
import { awakeOn, Player, visit } from '@/test-utils/player'
import type { GameState, ItemId } from '../types'

/** A day without incidents on which this favor is asked for. */
function dayWith(id: string, changes: Partial<GameState> = {}): Player {
  const p = awakeOn(s => favorsOf(s).some(f => f.id === id))
  const sys = { ...sysOf(p.state), sched: [] }
  p.state = { ...p.state, sys, ...changes }
  return p
}

const toasts = ({ events }: Player) =>
  events.flatMap(e => (e.t === 'toast' ? [e.text] : []))

const statusOf = ({ state }: Player, id: string) =>
  favorViews(state).find(f => f.id === id)?.status

/** Turns one of the people aboard. */
function withZombie(p: Player, id: string) {
  const { ship } = p.state
  const npcs = ship.npcs.map(n =>
    n.id === id ? { ...n, undead: 'roaming' as const } : n,
  )
  p.state = { ...p.state, ship: { ...ship, npcs } }
  return p
}

/** Collects what the prompt says about whatever the player turns to. */
function promptsOf(p: Player) {
  const prompts = new Set<string | undefined>()
  p.onStep = (_, action, after) => {
    if (action.t === 'face') prompts.add(describeTarget(after))
  }
  return prompts
}

const broken = ({ state }: Player) => state.ship.props.filter(q => q.isBroken)

const loose = ({ state }: Player, item: ItemId) =>
  state.ship.props.filter(q => q.item === item)

const WISHES = { ...GIFTS, ...LOST }

describe('what somebody would like', () => {
  it.each(Object.keys(WISHES))(
    'is on the list once they were asked, who never repeat themselves: %s',
    id => {
      const p = dayWith(id)
      const { call, owner } = WISHES[id]!
      const { said } = visit(p, p.npc(owner))
      expect(statusOf(p, id)).toBe('open')
      expect(toasts(p)).toContain(`New on your list: ${WISHES[id]!.label}.`)
      p.act({ t: 'wait' })
      const later = visit(p, p.npc(owner)).said
      const calls = [said, later, ...toasts(p)].filter(q => q.includes(call))
      expect(calls).toHaveLength(1)
    },
  )
})

describe('what somebody has lost', () => {
  it('is no news to whoever has already asked for it', () => {
    const p = dayWith('towel')
    visit(p, p.npc('rival'))
    const { roomId } = favorsOf(p.state)[0]!
    const { name } = p.state.ship.rooms.find(r => r.id === roomId)!
    p.state = { ...p.state, bag: ['pillow'] }
    expect(visit(p, p.npc('rival')).said).toContain(name)
    p.state = { ...p.state, bag: ['pillow', 'towel'] }
    const { said } = visit(p, p.npc('rival'))
    expect(said).toBe('Is that what I think it is?')
  })

  it('is on the list of whoever finds it first', () => {
    const p = dayWith('trumpet')
    visit(p, loose(p, 'trumpet'))
    expect(p.state.bag).toEqual(['trumpet'])
    expect(loose(p, 'trumpet')).toEqual([])
    expect(statusOf(p, 'trumpet')).toBe('open')
  })

  it.each<[string, Partial<GameState['stats']>]>([
    ['Take the $30', { money: 230, suspicion: 50 }],
    ['Say it was nothing', { money: 200, suspicion: 38 }],
  ])('is worth something to them: %s', (answer, stats) => {
    const p = dayWith('trumpet', { bag: ['trumpet'] })
    p.state = { ...p.state, stats: { ...p.state.stats, suspicion: 50 } }
    const { said } = visit(p, p.npc('band'), 'Give the trumpet', answer)
    expect(said).toContain(LOST.trumpet!.thanks)
    expect(p.state.stats).toMatchObject(stats)
    expect(p.state.bag).toEqual([])
    expect(statusOf(p, 'trumpet')).toBe('done')
  })

  it('may be something else that does the same', () => {
    const p = dayWith('trumpet', { bag: ['mug', 'lobster'] })
    const answer = 'Give the singing lobster'
    const { offered, said } = visit(p, p.npc('band'), answer)
    expect(offered).toContain(answer)
    expect(offered).not.toContain('Give the enamel mug')
    expect(offered).toContain('Say it was nothing')
    expect(offered).not.toContain('Take the $30')
    expect(said).toContain(LOST.trumpet!.instead)
    expect(p.state.bag).toEqual(['mug'])
  })

  it('is told apart from what only does the same', () => {
    const p = dayWith('towel', { bag: ['pillow', 'towel'] })
    const hints = new Map<string, string | undefined>()
    p.onStep = (_, __, { dialogue }) => {
      for (const { label, hint } of dialogue?.choices ?? []) {
        hints.set(label, hint)
      }
    }
    visit(p, p.npc('rival'))
    expect(hints.get('Give the numbered towel')).toMatch(/^Just what/)
    expect(hints.get('Give the neck pillow')).toMatch(/^Not theirs/)
  })

  it('ends the feud over it', () => {
    const p = dayWith('towel', { bag: ['towel'] })
    const flags = { rival: 1 }
    const followUps = [{ id: 'rivalReports', at: p.state.clock + 60 }]
    p.state = { ...p.state, sys: { ...sysOf(p.state), flags, followUps } }
    const { offered } = visit(p, p.npc('rival'), 'Give the numbered towel')
    expect(offered).toContain('Buy them a drink')
    expect(sysOf(p.state).followUps).toEqual([])
    expect(visit(p, p.npc('rival')).offered).not.toContain('Buy them a drink')
  })

  it('brings a zombie back to their senses', () => {
    const p = withZombie(dayWith('towel', { bag: ['towel'] }), 'rival')
    const { said } = visit(p, p.npc('rival'))
    // They say thanks before the ship says that nobody is left like that.
    expect(said).toMatch(/They're cured.*It's DAMP.*back to its usual level/)
    expect(p.npc('rival')[0]!.undead).toBe('cured')
    expect(statusOf(p, 'towel')).toBe('done')
  })

  it('stays in the bag as long as there is a bill for the zombie', () => {
    const bag: ItemId[] = ['towel', 'bills']
    const p = withZombie(dayWith('towel', { bag }), 'rival')
    const prompts = promptsOf(p)
    visit(p, p.npc('rival'))
    expect(prompts).toContain('Hand over the bill')
    expect(p.npc('rival')[0]!.undead).toBe('cured')
    expect(p.state.bag).toEqual(bag)
  })
})

describe('keys', () => {
  it('open one door, and what is behind it is worth something', () => {
    const p = dayWith('captains', { bag: ['keys'] })
    const { secret } = LOST.captains!
    const door = goalPlace(p.state, 'captains')!
    const { name } = lockedRoomAt(p.state.ship, door.x, door.y)!
    const prompts = promptsOf(p)
    expect(visit(p, [door]).said).toContain(secret!.text)
    expect(prompts).toContain(`Unlock ${name}`)
    // From the doorway, whoever reads about the captains can see them.
    expect(p.state.player).toMatchObject({ x: door.x, y: door.y })
    expect(p.earned('inspection')).toBe(true)
    expect(lockedRoomAt(p.state.ship, door.x, door.y)).toBeUndefined()

    const { money, suspicion } = p.state.stats
    const answers = ['Give the keys', secret!.mention]
    const { said } = visit(p, p.npc('widow'), ...answers)
    expect(said).toContain(secret!.hush)
    expect(p.state.stats).toMatchObject({
      money: money + 60,
      suspicion: suspicion + 20,
    })
    // Now they know who it was.
    const later = Array.from({ length: 9 }, () => visit(p, p.npc('widow')).said)
    expect(later.join(' ')).not.toContain('Somebody was in my cabin')
  })

  it('are no reason to mention what nobody has seen', () => {
    const p = dayWith('captains', { bag: ['keys'] })
    const { offered } = visit(p, p.npc('widow'), 'Give the keys')
    expect(offered).toContain('Say it was nothing')
    expect(offered).not.toContain(LOST.captains!.secret!.mention)
  })

  it('can be copied while somebody is looking for them', () => {
    const p = dayWith('captains')
    const copy = 'Buy the copy of the keys'
    expect(visit(p, p.props('giftCounter')).offered).not.toContain(copy)
    visit(p, p.npc('widow'))
    const found = new Player({ ...p.state, bag: ['keys'] })
    const counter = p.props('giftCounter')
    expect(visit(found, counter).offered).not.toContain(copy)
    expect(visit(p, counter, copy).offered).toContain(copy)
    expect(p.state.bag).toEqual(['copy'])
    const door = goalPlace(p.state, 'captains')!
    expect(visit(p, [door]).said).toContain(LOST.captains!.secret!.text)
    const { said } = visit(p, p.npc('widow'), 'Give the copy of the keys')
    expect(said).toContain(LOST.captains!.instead)
  })
})

describe('what is out of order', () => {
  it('is on the list once somebody tries to use it', () => {
    const p = dayWith('fountain')
    const { stats } = p.state
    const { offered } = visit(p, broken(p))
    expect(offered).toEqual([])
    expect(statusOf(p, 'fountain')).toBe('open')
    expect(p.state.stats.hydration).toBeLessThanOrEqual(stats.hydration)
  })

  it('works again after a repair, which takes time and the thing', () => {
    const p = dayWith('fountain', { bag: ['tape', 'mug'] })
    const spots = broken(p)
    const { x, y } = spots[0]!
    const start = p.state.clock
    const { money } = p.state.stats
    visit(p, spots, 'Use the roll of tape', 'Send a bill for $15')
    expect(p.state.stats.money).toBe(money + 15)
    expect(broken(p)).toEqual([])
    expect(p.state.bag).toEqual(['mug'])
    expect(p.state.clock).toBeGreaterThanOrEqual(start + 15)
    expect(p.events).toContainEqual({ t: 'shipChanged' })
    expect(statusOf(p, 'fountain')).toBe('done')

    const { hydration } = p.state.stats
    visit(p, [{ x, y }])
    expect(p.state.stats.hydration).toBeGreaterThan(hydration)
  })

  it('has to wait for whoever is in a hurry', () => {
    const p = dayWith('fountain', { bag: ['tape'] })
    const urgent = { kind: 'toilet', until: p.state.clock + 90 }
    p.state = { ...p.state, sys: { ...sysOf(p.state), urgent } }
    visit(p, broken(p), 'Use the roll of tape')
    expect(p.over).toBe(false)
    expect(broken(p)).toHaveLength(1)
  })
})

describe('gifts', () => {
  const SHELF = {
    sticky: 'toffee',
    metal: 'mug',
    soft: 'pillow',
    loud: 'lobster',
    flat: 'postcard',
    key: 'copy',
  } as const
  const bag: ItemId[] = ['toffee', 'mug', 'pillow', 'lobster', 'postcard']

  const giveAll = (p: Player, id: string) => {
    const { wants } = favorsOf(p.state).find(f => f.id === id)!
    const answers = wants.map(quality => `Give the ${inText(SHELF[quality])}`)
    const { owner } = GIFTS[id]!
    return { answers, ...visit(p, p.npc(owner), ...answers) }
  }

  it.each(Object.keys(GIFTS))(
    'are taken one by one, and paid for once there are three: %s',
    id => {
      const p = dayWith(id, { bag })
      const { money } = p.state.stats
      const { answers, offered, said } = giveAll(p, id)
      expect(said).toContain(GIFTS[id]!.excuse)
      expect(offered.filter(label => label === answers[0])).toHaveLength(1)
      expect(said).toContain(
        'Here\'s $45. Everybody back home will say, "You shouldn\'t have."',
      )
      expect(p.state.bag).toHaveLength(2)
      expect(p.state.stats.money).toBe(money + 45)
      expect(statusOf(p, id)).toBe('done')
    },
  )

  it('go next to the bucket of a sick cabin mate', () => {
    const p = dayWith('mateGifts', { bag })
    const sys = { ...sysOf(p.state), flags: { mateSick: 1 } }
    p.state = { ...p.state, sys }
    const { said } = giveAll(p, 'mateGifts')
    expect(said).toContain(
      'Put the gifts next to the bucket. NOT in the bucket.',
    )
  })
})

describe('the notice board', () => {
  it('puts what is lost, broken or below on the list, but no gifts', () => {
    const p = dayWith('mateGifts', { outbreak: 9 })
    const { said } = visit(p, p.props('noticeBoard'))
    expect(favorViews(p.state)).toHaveLength(3)
    expect(statusOf(p, 'mateGifts')).toBeUndefined()
    expect(said).toMatch(/TODAY.*LOST.*OUT OF ORDER.*CODE RED/s)
  })
})

describe('a thing in the cabin of somebody else', () => {
  it('can be taken, but not without a word about it', () => {
    const p = dayWith('captains', { bag: ['keys'] })
    const cabin = favorsOf(p.state).find(f => f.cabinId)!.cabinId
    visit(p, [goalPlace(p.state, 'captains')!])
    const { suspicion } = p.state.stats
    const inside = p.state.ship.props.filter(q => q.item && q.roomId === cabin)
    visit(p, inside)
    expect(p.state.bag).toEqual(['keys', inside[0]!.item])
    expect(p.state.stats.suspicion).toBe(suspicion + 10)
    expect(toasts(p)).toContain(
      "That was somebody else's. They're going to report it.",
    )
  })
})
