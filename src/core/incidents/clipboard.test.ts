/** @jest-environment node */
import { sysOf } from '../context'
import { ERRANDS } from '../favors'
import { deckAt } from '../grid'
import { onDeck, Player } from '@/test-utils/player'
import type { ItemId } from '../types'

/** Somebody who will be counted with the next point. */
function almost(number = 12, seed = 'deck') {
  const p = onDeck(number, seed)
  sysOf(p.state).flags.gathered = 23
  return p
}

/** Waits for the clipboard, and hears it out. */
function wait(p: Player) {
  while (!p.state.dialogue) p.act({ t: 'wait' })
  p.act({ t: 'advance' })
  return p
}

/** Somebody who has been down there for a while. */
function counted(bag: ItemId[] = []) {
  const p = almost()
  p.state = { ...p.state, bag }
  return wait(p)
}

function say(p: Player, label: string) {
  p.answer(labels => labels.indexOf(label))
  return p.state.dialogue!.pages[0]!
}

/** What comes of picking up a mop, and what it costs, with all kinds of luck. */
function mop(bag: ItemId[] = []) {
  const { state } = counted(bag)
  return Array.from({ length: 200 }, (_, rng) => {
    const p = new Player({ ...state, sys: { ...sysOf(state), rng } })
    const said = say(p, 'Pick up a mop')
    return `${said} +${p.state.stats.suspicion - state.stats.suspicion}`
  })
}

describe('somebody who counts the crew', () => {
  it('comes with the 24th time that they were noticed, not before', () => {
    const isHere = [18, 19].map(gathered => {
      const p = onDeck(14)
      sysOf(p.state).flags.gathered = gathered
      p.act({ t: 'wait' })
      return p.state.dialogue !== undefined
    })
    expect(isHere).toEqual([false, true])
  })

  it('does not notice a pipe', () => {
    const p = counted()
    const { clock, stats } = p.state
    expect(say(p, 'Stand with the pipes')).toContain('New pipe')
    expect(p.state.clock).toBe(clock + 10)
    expect(p.state.stats.suspicion).toBeLessThanOrEqual(stats.suspicion)
    p.act({ t: 'advance' })
    p.act({ t: 'wait' })
    expect(p.state.stats.suspicion).toBeGreaterThan(stats.suspicion)
  })

  it('believes half of those with a mop, and all of those in overalls', () => {
    const tries = mop()
    const believed =
      'The officer walks right past you. Nobody ever asks a person with a mop anything. +0'
    expect(new Set(tries)).toEqual(
      new Set([believed, '"That\'s a broom," says the officer. +12']),
    )
    const luck = tries.filter(text => text === believed).length
    expect(Math.abs(luck / tries.length - 0.5)).toBeLessThan(0.1)
    expect(new Set(mop(['overalls']))).toEqual(new Set([believed]))
  })

  it.each([
    [11, 'messcook', 10],
    [12, 'storekeeper', 11],
    [14, 'engineer', 12],
  ])('takes whoever is lost on deck %i to the stairs up', (from, who, to) => {
    const p = almost(from)
    const { x, y } = p.state.player
    for (let n = 0; n < 6; n++) p.go(p.towardAny(p.npc(who))!.dir!)
    expect(p.state.player).not.toMatchObject({ x, y })
    const { suspicion } = wait(p).state.stats
    expect(say(p, "Say you're lost")).toContain('The officer is lost, too.')
    expect(p.state.player).toMatchObject({ x, y })
    // It fades by a point every half hour.
    expect([4, 5]).toContain(p.state.stats.suspicion - suspicion)
    p.act({ t: 'advance' })
    p.act({ t: 'move', dir: 'up' })
    expect(deckAt(p.state.ship, p.state.player).number).toBe(to)
  })

  it('leaves alone whoever has friends on that deck', () => {
    const isAsked = [true, false].map(isFriend => {
      const p = onDeck(14)
      const sys = sysOf(p.state)
      const errands = sys.errands.map(e =>
        isFriend ? { ...e, step: ERRANDS[e.id]!.steps.length } : e,
      )
      const flags = { ...sys.flags, gathered: 24 }
      p.state = { ...p.state, sys: { ...sys, errands, flags } }
      p.act({ t: 'wait' })
      return p.state.dialogue !== undefined
    })
    expect(isAsked).toEqual([false, true])
  })

  it('waits until a countdown is over', () => {
    const p = almost()
    sysOf(p.state).urgent = { kind: 'wave', until: 2000 }
    for (let n = 0; n < 5; n++) p.act({ t: 'wait' })
    expect(p.state.dialogue).toBeUndefined()
    sysOf(p.state).urgent = undefined
    p.act({ t: 'wait' })
    expect(p.state.dialogue!.pages[0]).toContain('a clipboard')
  })

  it('does not come along to the decks of the guests', () => {
    const p = almost()
    p.state = { ...p.state, stats: { ...p.state.stats, suspicion: 59 } }
    while (!p.state.dialogue) p.act({ t: 'wait' })
    const read: string[] = []
    while (p.state.dialogue) {
      read.push(p.state.dialogue.pages[p.state.dialogue.page]!)
      p.answer((_, open) => open[0]!)
    }
    expect(read.join(' ')).toContain('up to deck 10')
    expect(read.join(' ')).not.toContain('a clipboard')
  })
})
