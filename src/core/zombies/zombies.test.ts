/** @jest-environment node */
import { CREW_ROOMS } from '../constants'
import { SYMPTOMS } from '../content'
import { sysOf, type Ctx } from '../context'
import { DIRS, doorsOf, isWalkable, isWater, roomKindAt, STEP } from '../grid'
import { MIDNIGHT } from '../time'
import { payUp } from './bite'
import { BITE, FEE_MINUTES, FEES, FIRST } from './constants'
import { canTurn, firstToTurn } from './guests'
import { awake, outbreak, settleDown, type Player } from '@/test-utils/player'
import type { Dir, GameState, Npc, PropKind, RoomKind, Spot } from '../types'

const gap = (a: Spot, b: Spot) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y)

/** Rooms that no zombie sets foot in. */
const SHUT: RoomKind[] = [...CREW_ROOMS, 'playerCabin', 'shop']

/** The first of so many free tiles in a row on the open deck. */
function lane(state: GameState, length: number) {
  const { tiles, width } = state.ship
  const isFree = (i: number) =>
    tiles[i] === 'deck' && isWalkable(state, i % width, Math.floor(i / width))
  const start = tiles.findIndex((_, i) =>
    Array.from({ length }, (_, n) => i + n).every(at => isFree(at)),
  )
  return { x: start % width, y: Math.floor(start / width) }
}

const { state: deserted } = awake('chase')
deserted.ship = { ...deserted.ship, npcs: [] }

/** For somebody whom no zombie wants to bite. */
const LEFT_ALONE = {
  sys: {
    ...(deserted.sys as object),
    sched: [],
    flags: { calmUntil: MIDNIGHT },
  },
}

/** Someone with nobody else aboard but one zombie. */
function meeting([at, spot]: Spot[], changes: Partial<GameState> = {}) {
  const p = awake('chase')
  const { ship, player, sys } = p.state
  const guest = ship.npcs.find(npc => npc.id === 'chairman')!
  const zombie: Npc = { ...guest, ...spot!, undead: 'roaming', home: spot }
  p.state = {
    ...p.state,
    ship: { ...ship, npcs: [zombie] },
    player: { ...player, ...at, facing: 'right' },
    sys: { ...(sys as object), sched: [] },
    ...changes,
  }
  return p
}

/**
 * The zombie is so many steps to the right, on the open deck. There is room to
 * walk on both sides.
 */
function chased(steps: number, changes?: Partial<GameState>) {
  const { x, y } = lane(deserted, steps + 8)
  return meeting(
    [4, 4 + steps].map(dx => ({ x: x + dx, y })),
    changes,
  )
}

const tilesAround = ({ x, y }: Spot) =>
  Object.values(STEP)
    .map(([dx, dy]) => ({ x: x + dx, y: y + dy }))
    .filter(spot => isWalkable(deserted, spot.x, spot.y))

function doorOf(kind: RoomKind): Spot {
  const { ship } = deserted
  const [i] = doorsOf(ship, r => r.kind === kind).keys()
  return { x: i! % ship.width, y: Math.floor(i! / ship.width) }
}

/** The tiles on both sides of the door to a room. The first is inside. */
function doorstep(kind: RoomKind): Spot[] {
  const isInside = ({ x, y }: Spot) => roomKindAt(deserted.ship, x, y) === kind
  const sides = tilesAround(doorOf(kind))
  return sides.toSorted((a, b) => +isInside(b) - +isInside(a))
}

/** Every tile on dry land beside the pool, each with the wet one next to it. */
function poolside(): Spot[][] {
  const pool = awake('chase').tiles('pool')
  return pool.flatMap(wet =>
    tilesAround(wet)
      .filter(({ x, y }) => !isWater(deserted.ship, x, y))
      .map(dry => [dry, wet]),
  )
}

/**
 * Puts a guest on the other side of the player. The zombie is about to take a
 * step in that direction.
 */
function tempted(p: Player) {
  const { player, ship, sys } = p.state
  const guest = awake('chase').npc('widow')[0]!
  const npcs = [...ship.npcs, { ...guest, x: player.x - 3, y: player.y }]
  const flags = { followed: 1 }
  p.state = { ...p.state, ship: { ...ship, npcs } }
  p.state.sys = { ...(sys as object), flags }
  return p
}

const zombieOf = (p: Player) => p.state.ship.npcs[0]!

const spotsOf = (p: Player) =>
  p.state.ship.npcs.map(({ id, x, y }) => ({ id, x, y }))

const linger = (p: Player, minutes: number) => {
  for (let n = 0; n < minutes; n++) p.act({ t: 'wait' })
}

const walk = (p: Player, ...dirs: Dir[]) => {
  for (const dir of dirs) p.act({ t: 'move', dir })
}

const bites = (p: Player) => p.events.filter(e => e.t === 'bitten').length

const toasts = (p: Player) =>
  p.events.flatMap(e => (e.t === 'toast' ? e.text : []))

/** Reads and answers until there is nothing more to say. */
const listen = (p: Player, answer = '') => {
  while (p.state.dialogue) {
    p.answer((labels, open) =>
      labels.includes(answer) ? labels.indexOf(answer) : open[0]!,
    )
  }
}

/** Somebody who has just squeezed past a zombie. */
const bitten = () => {
  const p = chased(1)
  p.act({ t: 'interact' })
  listen(p)
  return p
}

/** Goes to the bar, whatever comes up. Says what there is to choose from. */
const orderAt = (p: Player, answer = '') => {
  const bar = p.props('barCounter')
  for (let n = 0; n < 300 && !p.over && !p.approach(bar); n++) listen(p)
  const labels = p.state.dialogue!.choices.map(({ label }) => label)
  listen(p, answer)
  return labels
}

describe('a zombie', () => {
  it('takes one step for every two of the player', () => {
    const p = chased(3)
    walk(p, 'left', 'left')
    expect(gap(zombieOf(p), p.state.player)).toBe(4)
    walk(p, 'left', 'left')
    expect(gap(zombieOf(p), p.state.player)).toBe(5)
  })

  it.each([1, 2])('leans in from %d steps away before it bites', steps => {
    const p = chased(steps)
    linger(p, 1)
    expect(zombieOf(p)).toMatchObject({ undead: 'leaning', facing: 'left' })
    expect(p.events.at(-1)).toEqual({
      t: 'toast',
      text: expect.stringContaining('Mr. Thaddeus Crisp leans in'),
      isUrgent: true,
    })
    expect(bites(p)).toBe(0)
    const { health } = p.state.stats
    linger(p, 1)
    expect(bites(p)).toBe(1)
    expect(p.state.stats.health).toBe(health - BITE.hurts)
    expect(zombieOf(p).undead).toBe('roaming')
  })

  it('misses whoever steps away, but follows', () => {
    const p = chased(2)
    linger(p, 1)
    walk(p, 'left', 'left')
    expect(bites(p)).toBe(0)
    expect(zombieOf(p).undead).toBe('roaming')
    expect(gap(zombieOf(p), p.state.player)).toBe(2)
  })

  it('keeps up with the one in front', () => {
    const p = chased(3)
    const [first] = p.state.ship.npcs
    const last = { ...first!, x: first!.x + 1 }
    p.state = { ...p.state, ship: { ...p.state.ship, npcs: [last, first!] } }
    walk(p, 'left', 'left')
    expect(spotsOf(p).map(({ x }) => x)).toEqual([first!.x, first!.x - 1])
  })

  it('leaves the tile to whoever is faster', () => {
    const { x, y } = awake('chase')
      .tiles('deck')
      .find(spot => tilesAround(spot).length === 4)!
    // One is above that tile, one below, and the player is beside it.
    const p = meeting([
      { x: x - 1, y },
      { x, y: y - 1 },
    ])
    const [first] = p.state.ship.npcs
    const npcs = [first!, { ...first!, y: y + 1 }]
    p.state = { ...p.state, ship: { ...p.state.ship, npcs } }
    linger(p, 1)
    const [one, other] = spotsOf(p)
    expect(one).toMatchObject({ x, y })
    expect(other).not.toEqual(one)
  })

  it('leaves the chair to whoever sits down, and gets them up', () => {
    const p = awake('sit down')
    settleDown(p, 'chair')
    const { player, pastime, ship } = p.state
    const { at } = pastime!
    // Straight across the chair is the shortest way to the player.
    const x = 2 * at.x - player.x
    const y = 2 * at.y - player.y
    expect(isWalkable(p.state, x, y)).toBe(true)
    const guest = ship.npcs.find(npc => !npc.staff)!
    const zombie: Npc = { ...guest, x, y, undead: 'roaming', home: at }
    p.state = { ...p.state, ship: { ...ship, npcs: [zombie] } }
    linger(p, 1)
    expect(zombieOf(p)).not.toMatchObject(at)
    expect(p.state.pastime).toBeDefined()
    linger(p, 2)
    expect(zombieOf(p).undead).toBe('leaning')
    expect(p.state.pastime).toBeUndefined()
  })

  it('cannot be walked into by mistake', () => {
    const p = chased(1)
    const { player } = p.state
    walk(p, 'right', 'right')
    expect(p.state.player).toEqual(player)
    expect(bites(p)).toBe(0)
  })

  it('lets whoever is bitten through, as one of them', () => {
    const p = tempted(chased(1, { conditions: ['bitten'] }))
    const { x } = p.state.player
    walk(p, 'right')
    expect(p.state.player.x).toBe(x + 1)
    expect(zombieOf(p).x).toBe(x)
    expect(bites(p)).toBe(0)
  })

  it('lets people squeeze past, for a bite', () => {
    const p = tempted(chased(1))
    const { x } = p.state.player
    p.act({ t: 'interact' })
    expect(p.state.player.x).toBe(x + 1)
    expect(zombieOf(p)).toMatchObject({ x, undead: 'roaming' })
    expect(bites(p)).toBe(1)
  })

  it.each<[string, Spot[]]>([
    ['pool', poolside()[0]!.toReversed()],
    ...SHUT.map((kind): [string, Spot[]] => [kind, doorstep(kind)]),
  ])('leaves people alone in the %s', (_, spots) => {
    const p = meeting(spots)
    linger(p, 20)
    expect(bites(p)).toBe(0)
    expect(zombieOf(p)).not.toMatchObject(spots[0]!)
  })

  it('has no eyes for anyone who has just been bitten', () => {
    const p = bitten()
    p.act({ t: 'face', dir: 'left' })
    p.act({ t: 'interact' })
    for (let n = 0; n < FEE_MINUTES / 2; n++) {
      // Right behind it, wherever it goes.
      const [spot] = tilesAround(zombieOf(p))
      p.state = { ...p.state, player: { ...p.state.player, ...spot } }
      linger(p, 1)
      expect(zombieOf(p).undead).toBe('roaming')
    }
    expect(bites(p)).toBe(1)
  })

  it('ends the swim of whoever squeezes past it onto the deck', () => {
    const [[dry, wet]] = poolside() as [Spot[]]
    const p = meeting([wet!, dry!], LEFT_ALONE)
    linger(p, 1)
    expect(p.state.pastime?.id).toBe('swim')
    p.state.ship = { ...p.state.ship, npcs: [{ ...zombieOf(p), ...dry }] }
    const dir = DIRS.find(
      d => wet!.x + STEP[d][0] === dry!.x && wet!.y + STEP[d][1] === dry!.y,
    )!
    p.act({ t: 'face', dir })
    p.act({ t: 'interact' })
    expect(p.state.player).toMatchObject(dry!)
    expect(p.state.pastime).toBeUndefined()
  })

  it('goes around whoever is home again', () => {
    const p = chased(4)
    const zombie = zombieOf(p)
    const inTheWay = { x: zombie.x - 1, y: zombie.y }
    const cured: Npc = { ...zombie, ...inTheWay, undead: 'cured' }
    delete cured.home
    p.state.ship = { ...p.state.ship, npcs: [zombie, cured] }
    linger(p, 8)
    expect(bites(p)).toBe(1)
  })

  it.each(['roaming', 'cured'] as const)(
    'gets out of the middle of the pool again: %s',
    undead => {
      const { ship } = deserted
      const isWet = ({ x, y }: Spot) => isWater(ship, x, y)
      const middle = awake('chase')
        .tiles('pool')
        .find(spot => tilesAround(spot).every(tile => isWet(tile)))!
      const [[dry]] = poolside() as [Spot[]]
      const p = meeting([deserted.player, middle])
      const pushed: Npc = { ...zombieOf(p), undead, home: dry }
      p.state.ship = { ...ship, npcs: [pushed] }
      linger(p, 5)
      expect(isWet(zombieOf(p))).toBe(false)
    },
  )

  it('gets out of the pool before it bites somebody at the edge', () => {
    const people = poolside().map(spots => meeting(spots))
    const bittenAfter = (minutes: number) => {
      for (const p of people) linger(p, minutes)
      return people.filter(p => bites(p) > 0).length
    }
    expect(bittenAfter(2)).toBe(0)
    expect(bittenAfter(10)).toBeGreaterThan(0)
  })

  it('gets out of a doorway with a sign', () => {
    const door = doorOf('playerCabin')
    const p = meeting([deserted.player, door])
    linger(p, 1)
    expect(zombieOf(p)).not.toMatchObject(door)
  })

  it('changes places with whoever comes through the door', () => {
    const door = doorOf('restroom')
    const [inside, outside] = doorstep('restroom')
    const p = meeting([inside!, outside!])
    const zombie = zombieOf(p)
    const angry: Npc = { ...zombie, ...door, undead: 'cured', home: outside }
    p.state.ship = { ...p.state.ship, npcs: [zombie, angry] }
    linger(p, 1)
    const [first, second] = p.state.ship.npcs
    expect(first).toMatchObject({ ...door, undead: 'leaning' })
    expect(second).toMatchObject({ ...outside, home: undefined })
  })
})

describe('a bite', () => {
  it.each<[PropKind, string]>([
    ['barCounter', 'Buy water'],
    ['giftCounter', 'Buy the postcard'],
  ])('is cured by anything that costs money: %s', (till, answer) => {
    const p = bitten()
    expect(p.state.conditions).toEqual(['bitten'])
    expect(p.state.urgent?.minutesLeft).toBeGreaterThanOrEqual(FEE_MINUTES)
    while (p.state.conditions.length > 0 && !p.over) {
      if (p.state.dialogue) listen(p, answer)
      else p.approach(p.props(till))
    }
    expect(p.over).toBe(false)
    expect(p.state.urgent).toBeUndefined()
  })

  it('can be paid for without money', () => {
    const p = bitten()
    p.state = { ...p.state, stats: { ...p.state.stats, money: 0 } }
    orderAt(p, 'Ask what cures a satisfied guest')
    expect(p.state.conditions).toEqual([])
  })

  it('is the end of whoever pays for nothing', () => {
    const p = bitten()
    linger(p, p.state.urgent!.minutesLeft - 1)
    expect(p.over).toBe(false)
    expect(toasts(p)).toEqual(expect.arrayContaining(Object.values(SYMPTOMS)))
    linger(p, 1)
    expect(p.state.result?.cause).toBe('satisfied')
  })

  it('sends people to the bar, with time enough to walk there', () => {
    const p = bitten()
    const { target, minutesLeft } = p.state.urgent!
    const bar = p.props('barCounter')
    expect(bar).toContainEqual(expect.objectContaining(target))
    expect(minutesLeft).toBe(FEE_MINUTES)
    const farOff = p.tiles('deck').at(-1)!
    const slow = meeting([farOff, tilesAround(farOff)[0]!], { pace: 1 })
    linger(slow, 2)
    expect(slow.state.urgent!.minutesLeft).toBeGreaterThan(FEE_MINUTES)
  })

  it('is over for whoever is paying as the time runs out', () => {
    const p = bitten()
    orderAt(p, 'Nothing, thanks')
    linger(p, p.state.urgent!.minutesLeft - 1)
    p.act({ t: 'interact' })
    listen(p, 'Buy water')
    expect(p.over).toBe(false)
    expect(p.state.conditions).toEqual([])
  })

  it('is not cured by finding money', () => {
    const { state } = bitten()
    const found = { t: 'stat', stat: 'money', delta: 20 }
    const c = {
      s: { ...state },
      y: sysOf(state),
      ev: [found],
    } as unknown as Ctx
    payUp(c)
    expect(c.s.conditions).toContain('bitten')
  })

  it('has to wait while something else is more urgent', () => {
    const urgent = { label: 'Get to a toilet', minutesLeft: 21 }
    const p = chased(1, { urgent })
    const until = p.state.clock + urgent.minutesLeft
    const sys = { ...sysOf(p.state), urgent: { kind: 'toilet', until } }
    p.state = { ...p.state, sys }
    p.act({ t: 'interact' })
    linger(p, 1)
    expect(bites(p)).toBe(1)
    expect(p.state.urgent).toMatchObject({ ...urgent, minutesLeft: 20 })
    expect(p.state.conditions).not.toContain('bitten')
    expect(toasts(p)).not.toContain(SYMPTOMS[20])
  })

  it('makes someone with the bills read their own', () => {
    const p = chased(2, { bag: ['bills'] })
    const { money } = p.state.stats
    linger(p, 2)
    expect(bites(p)).toBe(1)
    expect(p.state.stats.money).toBe(money - FEES.reading)
    expect(p.state.bag).toEqual(['bills'])
    expect(p.state.conditions).toEqual([])
    expect(p.state.urgent).toBeUndefined()
  })
})

describe('a bill', () => {
  it('cures whoever the player walks into, and nobody is in the way', () => {
    const p = chased(1, { bag: ['bills'] })
    const { x } = p.state.player
    walk(p, 'right')
    const { id, name, undead } = zombieOf(p)
    expect(undead).toBe('cured')
    expect(p.state.dialogue?.speaker).toBe(name)
    expect(p.events).toContainEqual({ t: 'spoke', npcId: id })
    listen(p)
    walk(p, 'right')
    expect(p.state.player.x).toBe(x + 1)
    expect(bites(p)).toBe(0)
  })

  it('cures those, too, who leave the player alone right now', () => {
    const p = chased(1, { ...LEFT_ALONE, bag: ['bills'] })
    walk(p, 'right')
    expect(zombieOf(p).undead).toBe('cured')
  })

  it('is printed at the bar, once, which changes the task', () => {
    const ask = 'Ask what cures a satisfied guest'
    const p = outbreak('deck')
    const [before] = p.state.goals
    expect(before!.id).toBe('bills')
    expect(orderAt(p, ask)).toContain(ask)
    expect(p.state.bag).toContain('bills')
    const [after] = p.state.goals
    expect(after!.id).toBe('bills')
    expect(after!.label).not.toBe(before!.label)
    for (const { label } of [before!, after!]) {
      expect(toasts(p)).toContainEqual(expect.stringContaining(label))
    }
    expect(orderAt(p)).not.toContain(ask)
  })

  it('for everybody ends the outbreak, and they all go home', () => {
    const p = outbreak('deck')
    const before = spotsOf(p)
    p.state = { ...p.state, bag: ['bills'] }
    for (let n = 0; n < 900 && !p.over && p.zombies().length > 0; n++) {
      if (p.state.dialogue) listen(p)
      else p.approach(p.zombies())
    }
    expect(p.earned('killjoy')).toBe(true)
    expect(p.state.goals[0]).toMatchObject({ id: 'bills', status: 'done' })
    for (let n = 0; n < 200 && p.state.ship.npcs.some(q => q.home); n++) {
      if (p.state.dialogue) listen(p)
      else p.act({ t: 'wait' })
    }
    expect(spotsOf(p)).toEqual(before)
  })
})

describe('an angry guest', () => {
  it('stays to complain, and only then goes home', () => {
    const p = chased(1, { bag: ['bills'] })
    const { x, y } = zombieOf(p)
    const home = { x: x + 3, y }
    p.state.ship = { ...p.state.ship, npcs: [{ ...zombieOf(p), home }] }
    walk(p, 'right')
    expect(zombieOf(p)).toMatchObject({ x, y, undead: 'cured' })
    listen(p)
    linger(p, 1)
    expect(zombieOf(p)).toMatchObject(home)
  })

  it('changes places with another one who comes the other way', () => {
    const p = chased(4)
    const { x, y } = zombieOf(p)
    const [a, b, c, d] = [0, 1, 2, 3].map(dx => ({ x: x + dx, y }))
    const angry: Npc = { ...zombieOf(p), undead: 'cured' }
    const npcs = [
      { ...angry, ...b!, home: c },
      // There is another way for this one. Still, the last one has to wait.
      { ...angry, ...c!, home: { x, y: y + 1 } },
      { ...angry, ...d!, home: a },
    ]
    p.state = { ...p.state, ship: { ...p.state.ship, npcs } }
    walk(p, 'left', 'left')
    expect(spotsOf(p)).toMatchObject([c, b, d])
  })

  it('walks around the player', () => {
    const p = chased(1)
    const { x, y } = p.state.player
    const home = { x: x - 1, y }
    const guest: Npc = { ...zombieOf(p), undead: 'cured', home }
    p.state = { ...p.state, ship: { ...p.state.ship, npcs: [guest] } }
    linger(p, 4)
    expect(zombieOf(p)).toMatchObject(home)
  })

  it('pushes past whoever stands around at the buffet, one at a time', () => {
    const p = awake('chase')
    // Three in a row along the counter. Anybody satisfied stays in the middle.
    const [here, between, home] = p
      .props('buffetCounter')
      .flatMap(({ x, y }) =>
        Object.values(STEP).map(([dx, dy]) =>
          [-1, 0, 1].map(n => ({ x: x + dx + n * dy, y: y + dy + n * dx })),
        ),
      )
      .find(line => line.every(({ x, y }) => isWalkable(deserted, x, y)))!
    const [guest] = p.npc('chairman')
    const npcs: Npc[] = [
      { ...guest!, ...between, undead: 'roaming', home: between },
      { ...guest!, ...here, undead: 'cured', home },
      { ...guest!, ...home, undead: 'cured', home: here },
    ]
    p.state = { ...p.state, ship: { ...p.state.ship, npcs } }
    linger(p, 1)
    expect(spotsOf(p)).toMatchObject([here, between, home])
    linger(p, 2)
    expect(spotsOf(p)).toMatchObject([between, home, here])
  })
})

describe('an outbreak', () => {
  it('spreads from one guest to the next, and the player hears it if near', () => {
    const heard = [3, 9].map(steps => {
      const p = chased(steps, LEFT_ALONE)
      const { ship, player } = p.state
      const spot = { x: player.x + steps + 1, y: player.y }
      const next = { ...awake('chase').npc('widow')[0]!, ...spot }
      p.state = { ...p.state, ship: { ...ship, npcs: [...ship.npcs, next] } }
      linger(p, 1)
      expect(p.zombies()).toHaveLength(2)
      return toasts(p).some(text => text.includes('has no more complaints.'))
    })
    expect(heard).toEqual([true, false])
  })

  it('starts with a few guests, but nobody right beside the player', () => {
    const { state } = awake('deck')
    const { ship, player } = state
    expect(firstToTurn(state)).toHaveLength(FIRST)
    for (const guest of ship.npcs.filter(npc => canTurn(ship, npc))) {
      const [dx, dy] = DIRS.map(dir => STEP[dir]).find(([x, y]) =>
        isWalkable(state, guest.x + x, guest.y + y),
      )!
      const beside = { ...player, x: guest.x + dx, y: guest.y + dy }
      expect(firstToTurn({ ...state, player: beside })).not.toContain(guest)
    }
  })

  it.each([
    ['their cabin', (p: Player) => p.state.player],
    ['the pool', (p: Player) => p.tiles('pool')[0]!],
    ['the open', (p: Player) => p.tiles('deck')[0]!],
  ])(
    'gets to everyone, but past no sign, with the player in %s',
    (_, spotOf) => {
      const p = outbreak('deck')
      p.state = { ...p.state, player: { ...p.state.player, ...spotOf(p) } }
      const wrong: Npc[] = []
      p.onStep = (_, __, { ship }) => {
        wrong.push(
          ...ship.npcs.filter(({ x, y, home }) => {
            const kind = roomKindAt(ship, x, y)
            return (
              home && (isWater(ship, x, y) || (kind && SHUT.includes(kind)))
            )
          }),
        )
      }
      const isLeft = () =>
        p.state.ship.npcs.some(npc => canTurn(p.state.ship, npc))
      for (let n = 0; n < 300 && isLeft(); n++) {
        listen(p)
        // Whoever stands around all day would not live to see it.
        const stats = { ...p.state.stats, health: 100, hydration: 100 }
        p.state = { ...p.state, stats, conditions: [], urgent: undefined }
        p.act({ t: 'wait' })
      }
      expect(isLeft()).toBe(false)
      expect(wrong).toEqual([])
    },
  )
})
