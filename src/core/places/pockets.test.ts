/** @jest-environment node */
import { POCKET_TEXT, POCKETS } from '../content/pocket-text'
import { sysOf, type Sys } from '../context'
import { describeTarget } from '../engine'
import { DIRS, STEP } from '../grid'
import { awake, Player } from '@/test-utils/player'
import type { Dir, GameState } from '../types'

/** The day that all of them begin with. */
const { state: MORNING } = awake('pocket')

const personIn = ({ ship }: GameState, id: string) =>
  ship.npcs.find(npc => npc.id === id)!

/** Next to somebody, and looking at them. */
function beside(state: GameState, id: string, facing: Dir): GameState {
  const { x, y } = personIn(state, id)
  const [dx, dy] = STEP[facing]
  return { ...state, player: { x: x - dx, y: y - dy, facing } }
}

/**
 * Right behind somebody who has been talked to and wants nothing, on a day
 * without incidents. Nobody else is aboard unless the test says so.
 */
function behind(id: string, sys: Partial<Sys> = {}, others: string[] = []) {
  const { ship } = MORNING
  const y = sysOf(MORNING)
  const npcs = ship.npcs.filter(n => n.id === id || others.includes(n.id))
  const quiet: Sys = {
    ...y,
    sched: [],
    met: [id],
    favors: y.favors.map(favor => ({ ...favor, isKnown: true })),
    errands: y.errands.map(errand => ({ ...errand, isKnown: true })),
    ...sys,
  }
  const s = { ...MORNING, ship: { ...ship, npcs }, sys: quiet }
  return new Player(beside(s, id, personIn(MORNING, id).facing))
}

const choose = (p: Player, label: string) =>
  p.answer(labels => labels.indexOf(label))

const pageOf = ({ state }: Player) => state.dialogue?.pages[0]

/** Goes through with it, with so much luck. */
function reach(
  id: string,
  rng: number,
  conditions: GameState['conditions'] = [],
) {
  const p = behind(id, { rng })
  p.state = { ...p.state, conditions }
  p.act({ t: 'interact' })
  choose(p, 'Reach into their pocket')
  return p
}

const isCaught = (p: Player) => p.events.some(({ t }) => t === 'spoke')

const LUCK = Array.from({ length: 1000 }, (_, n) => n)
const unlucky = (id: string) => LUCK.find(rng => isCaught(reach(id, rng)))!
const lucky = (id: string) => LUCK.find(rng => !isCaught(reach(id, rng)))!

describe('a pocket', () => {
  it('is there only from right behind, and after the first talk', () => {
    const { state } = behind('chairman')
    const { facing, name } = personIn(state, 'chairman')
    expect(describeTarget(state)).toBe(`Sneak up on ${name}`)
    for (const dir of DIRS.filter(d => d !== facing)) {
      expect(describeTarget(beside(state, 'chairman', dir))).toBe(
        `Talk to ${name}`,
      )
    }
    const stranger = behind('chairman', { met: [] })
    expect(describeTarget(stranger.state)).toBe(`Talk to ${name}`)
  })

  it('is left alone in an emergency', () => {
    const { state } = behind('chairman')
    const urgent = { label: 'Muster station', minutesLeft: 9 }
    expect(describeTarget({ ...state, urgent })).toMatch(/^Talk to /)
  })

  it('is watched by whoever wants something', () => {
    const { state } = behind('rival', {
      favors: [
        { id: 'towel', wants: ['soft'], isKnown: false, roomId: 'pool' },
      ],
    })
    expect(describeTarget(state)).toMatch(/^Talk to /)
  })

  it('comes after a hello, which is a talk like any other', () => {
    const p = behind('chairman')
    p.act({ t: 'interact' })
    expect(p.state.dialogue!.choices[0]!.label).toBe('Say hello')
    p.answer(() => 0)
    expect(p.events).toContainEqual({ t: 'spoke', npcId: 'chairman' })
    const { name } = personIn(p.state, 'chairman')
    expect(p.state.dialogue!.speaker).toBe(name)
  })

  it('holds what it says, and only once', () => {
    const p = reach('chairman', lucky('chairman'))
    expect(pageOf(p)).toBe(POCKETS.chairman!.text)
    expect(p.state.stats.money).toBe(208)
    p.act({ t: 'advance' })
    expect(describeTarget(p.state)).toMatch(/^Talk to /)
  })

  it('may be worth more than money', () => {
    const file = reach('security', lucky('security'))
    expect(file.state.stats.suspicion).toBe(0)
    const socks = reach('launderer', lucky('launderer'))
    expect(socks.state.bag).toEqual(['socks'])
  })

  it('is counted for the badge, and so is being caught', () => {
    const [clean, caught] = [lucky, unlucky].map(
      find => sysOf(reach('chairman', find('chairman')).state).flags,
    )
    expect(clean).toMatchObject({ pockets: 1 })
    expect(clean).not.toHaveProperty('caught')
    expect(caught).toMatchObject({ caught: 1 })
    expect(caught).not.toHaveProperty('pockets')
  })

  it('is not there behind a zombie', () => {
    const p = behind('chairman')
    const { ship } = p.state
    const npcs = ship.npcs.map(n => ({ ...n, undead: 'roaming' as const }))
    p.state = { ...p.state, ship: { ...ship, npcs } }
    p.act({ t: 'interact' })
    const labels = p.state.dialogue?.choices.map(({ label }) => label) ?? []
    expect(labels).not.toContain('Reach into their pocket')
  })

  it('may teach how it is done', () => {
    const { state } = behind('chairman')
    const widow = {
      ...personIn(state, 'chairman'),
      id: 'widow',
      name: 'Mrs. P',
    }
    const p = behind('chairman', { rng: lucky('chairman'), met: ['widow'] })
    p.state = { ...p.state, ship: { ...p.state.ship, npcs: [widow] } }
    p.act({ t: 'interact' })
    choose(p, 'Reach into their pocket')
    expect(pageOf(p)).toBe(POCKETS.widow!.text)
    expect(sysOf(p.state).flags.lesson).toBe(1)
  })
})

const shareOf = (tries: Player[]) =>
  tries.filter(p => !isCaught(p)).length / tries.length

const hintFor = (p: Player) => {
  p.act({ t: 'interact' })
  return p.state.dialogue!.choices[1]!.hint
}

describe('the odds of it', () => {
  it('are three in four, and nine in ten in the dark', () => {
    const alone = LUCK.map(rng => reach('chairman', rng))
    expect(Math.abs(shareOf(alone) - 0.75)).toBeLessThan(0.04)
    const dark = LUCK.map(rng => reach('chairman', rng, ['dark']))
    expect(Math.abs(shareOf(dark) - 0.9)).toBeLessThan(0.04)
  })

  it('are one in two while somebody looks', () => {
    const seen = LUCK.map(rng => {
      const p = behind('band', { rng }, ['captain'])
      const { player, ship } = p.state
      const { x, y } = personIn(p.state, 'band')
      const [dx, dy] = STEP[player.facing]
      const facing = DIRS.find(
        dir => STEP[dir][0] === -dx && STEP[dir][1] === -dy,
      )!
      const npcs = ship.npcs.map(npc =>
        npc.id === 'captain' ? { ...npc, x: x + dx, y: y + dy, facing } : npc,
      )
      p.state = { ...p.state, ship: { ...ship, npcs } }
      p.act({ t: 'interact' })
      choose(p, 'Reach into their pocket')
      return p
    })
    expect(Math.abs(shareOf(seen) - 0.5)).toBeLessThan(0.04)
  })

  it('are nine in ten after the lesson', () => {
    const taught = LUCK.map(rng => {
      const p = behind('chairman', { rng, flags: { lesson: 1 } })
      p.act({ t: 'interact' })
      choose(p, 'Reach into their pocket')
      return p
    })
    expect(Math.abs(shareOf(taught) - 0.9)).toBeLessThan(0.04)
  })

  it('are said before anybody tries, and so is the price', () => {
    expect(hintFor(behind('chairman'))).toBe(
      'Three times out of four it works. If not, $10 or +15 suspicion',
    )
    const poor = behind('chairman')
    poor.state = { ...poor.state, stats: { ...poor.state.stats, money: 9 } }
    expect(hintFor(poor)).toBe(
      'Three times out of four it works. If not, +15 suspicion',
    )
    const taught = behind('chairman', { flags: { lesson: 1 } })
    expect(hintFor(taught)).toMatch(/^Nine times out of ten/)
    expect(hintFor(behind('mate'))).toMatch(/it costs nothing$/)
  })

  it('are worse while somebody looks, but not if they look away', () => {
    const p = behind('band', {}, ['captain'])
    const { player, ship } = p.state
    const { x, y } = personIn(p.state, 'band')
    const [dx, dy] = STEP[player.facing]
    /** With the captain ahead of the two, and looking one way or the other. */
    const oddsWith = (facing: Dir, undead?: 'roaming') => {
      const spot = { x: x + dx, y: y + dy }
      const npcs = ship.npcs.map(npc =>
        npc.id === 'captain' ? { ...npc, ...spot, facing, undead } : npc,
      )
      const state = { ...p.state, ship: { ...ship, npcs } }
      return hintFor(new Player(state))
    }
    const back = DIRS.find(
      dir => STEP[dir][0] + dx === 0 && STEP[dir][1] + dy === 0,
    )!
    expect(oddsWith(back)).toMatch(/^Half the time/)
    expect(oddsWith(player.facing)).toMatch(/^Three times out of four/)
    expect(oddsWith(back, 'roaming')).toMatch(/^Three times out of four/)
  })
})

describe('whoever is caught at it', () => {
  it('pays $10, or is remembered, and gets no second try', () => {
    const rng = unlucky('chairman')
    const [page] = POCKET_TEXT.caught.split('{name}')
    const generous = reach('chairman', rng)
    expect(pageOf(generous)).toContain(page)
    choose(generous, 'Say you were putting $10 in')
    expect(generous.state.stats).toMatchObject({ money: 190, suspicion: 10 })
    const honest = reach('chairman', rng)
    choose(honest, 'Say you were looking for your pocket')
    expect(honest.state.stats).toMatchObject({ money: 200, suspicion: 25 })
    honest.act({ t: 'advance' })
    expect(describeTarget(honest.state)).toMatch(/^Talk to /)
  })

  it('cannot have been putting $10 in without $10', () => {
    const p = behind('chairman', { rng: unlucky('chairman') })
    p.state = { ...p.state, stats: { ...p.state.stats, money: 9 } }
    p.act({ t: 'interact' })
    choose(p, 'Reach into their pocket')
    const isShut = p.state.dialogue!.choices.map(q => !!q.disabled)
    expect(isShut).toEqual([true, false])
  })

  it('may try again in their own cabin, for nothing', () => {
    const p = reach('mate', unlucky('mate'))
    expect(pageOf(p)).toBe(POCKET_TEXT.mate)
    expect(p.state.stats).toMatchObject({ money: 200, suspicion: 10 })
    p.act({ t: 'advance' })
    expect(describeTarget(p.state)).toMatch(/^Sneak up on your /)
  })
})
