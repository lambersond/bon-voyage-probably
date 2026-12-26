import { arrowPose, destination, tileAhead } from './guide'
import { routeTo } from './route'
import { goalPlace, isWalkable, isWater, STEP, type Dir } from '@/core'
import { GOAL_LABELS, WINDOWS } from '@/test-utils/bot/constants'
import { exploringSession, openWay } from '@/test-utils/client/sessions'
import { atStairs, awake, outbreak, type Player } from '@/test-utils/player'

/** Most have a locked bridge. In one, a chair is nearest from outside. */
const SEEDS = ['lead-1', 'lead-5', 'lead-7', 'lead-11']
/** Four of these stand right by the water, on both sides of the pool. */
const CHAIRS_ALL_AROUND = 'follow-56'
const DIRS = Object.keys(STEP) as Dir[]

/** Someone with one thing to do, at the time for it, and with no trouble. */
function eager(seed: string, id: string) {
  const p = awake(seed)
  const { clock, stats, sys } = p.state
  const [opensAt] = WINDOWS[id]!
  p.state = {
    ...p.state,
    clock: Math.max(clock, opensAt),
    goals: [{ id, label: id, points: 1, hint: '', status: 'open', opensAt }],
    stats: { ...stats, health: 90, hydration: 90 },
    sys: { ...(sys as object), sched: [] },
  }
  return p
}

/** The same on every tile of the pool, one after the other. */
function swimmers(seed: string, id: string) {
  const { tiles, width } = awake(seed).state.ship
  return tiles.flatMap((tile, i) => {
    if (tile !== 'pool') return []
    const p = eager(seed, id)
    const spot = { x: i % width, y: Math.floor(i / width) }
    p.state = { ...p.state, player: { ...p.state.player, ...spot } }
    return [p]
  })
}

/** One step along the arrow, or whatever can be done at the end of it. */
function follow(p: Player, id: string) {
  const { dialogue, player } = p.state
  const answers = [
    GOAL_LABELS[id] ?? '-',
    'Ask for a visitor sticker',
    'Print everybody',
    // What helps against a bite.
    'Buy water',
  ]
  const target = destination(p.state, id)
  if (dialogue) {
    p.answer((labels, open) => {
      const isWanted = (i: number) =>
        answers.some(answer => labels[i]!.startsWith(answer))
      return open.find(i => isWanted(i)) ?? open.at(-1)!
    })
  } else if (target) {
    // Only by the way that the arrow takes, or a wrong one would not show.
    const [next = target] = routeTo(p.state, target)
    const dir = DIRS.find(
      d => player.x + STEP[d][0] === next.x && player.y + STEP[d][1] === next.y,
    )!
    // Somebody may stand in a doorway. The only way is to squeeze past them.
    const isUsed = next === target || !isWalkable(p.state, next.x, next.y)
    p.act({ t: isUsed ? 'face' : 'move', dir })
    if (isUsed) p.act({ t: 'interact' })
  } else p.act({ t: 'wait' })
}

/** How the goal stands after going where the arrow leads. */
function outcome(p: Player, id: string) {
  const status = () => p.state.goals.find(g => g.id === id)!.status
  for (let n = 0; n < 500 && status() === 'open'; n++) follow(p, id)
  return status()
}

describe('game/deck/guide', () => {
  it.each(Object.keys(WINDOWS).filter(id => id !== 'laps' && id !== 'bills'))(
    'should lead to where a goal can be done: %s',
    id => {
      for (const seed of SEEDS) {
        expect([seed, outcome(eager(seed, id), id)]).toEqual([seed, 'done'])
      }
    },
  )

  it('should lead to the bills, and then to everyone who needs one', () => {
    for (const seed of SEEDS) {
      const p = outbreak(seed)
      expect([seed, outcome(p, 'bills')]).toEqual([seed, 'done'])
      expect(p.zombies()).toEqual([])
    }
  })

  it.each(['sunbathe', 'stretch'])(
    'should lead a swimmer out of the pool to a deck chair: %s',
    id => {
      for (const p of swimmers(CHAIRS_ALL_AROUND, id)) {
        const { player } = p.state
        const chair = destination(p.state, id)!
        expect(tileAhead(p.state, chair).isGoal).toBe(false)
        expect([player, outcome(p, id)]).toEqual([player, 'done'])
      }
    },
  )

  it('should lead a swimmer to the deck without a detour', () => {
    for (const p of swimmers(CHAIRS_ALL_AROUND, 'laps')) {
      const { player } = p.state
      const { length } = routeTo(p.state, destination(p.state, 'laps')!)
      for (let n = 0; n < length; n++) follow(p, 'laps')
      expect([player, destination(p.state, 'laps')]).toEqual([
        player,
        undefined,
      ])
    }
  })

  it('should lead to a goal that was picked, but first out of danger', () => {
    const state = exploringSession().getState()
    const goal = state.goals.find(({ id }) => goalPlace(state, id))!
    const urgent = { label: 'Run', minutesLeft: 20 }
    const target = { x: 9, y: 9 }

    expect(destination(state)).toBeUndefined()
    expect(destination(state, goal.id)).toEqual(goalPlace(state, goal.id))
    const hurried = { ...state, urgent: { ...urgent, target } }
    expect(destination(hurried, goal.id)).toEqual(target)
    expect(destination({ ...state, urgent }, goal.id)).toBeUndefined()
  })

  it('should point a swimmer at the rim of the pool', () => {
    for (const p of swimmers(CHAIRS_ALL_AROUND, 'show')) {
      const { player, ship } = p.state
      const { x, y } = tileAhead(p.state, destination(p.state, 'show')!)
      const isWet = isWater(ship, x, y)
      const isRim = DIRS.some(d =>
        isWater(ship, x + STEP[d][0], y + STEP[d][1]),
      )
      expect([player, isWet, isRim]).toEqual([player, false, true])
    }
  })

  it('should point at a goal that is close by', () => {
    const state = exploringSession().getState()
    const [dx, dy] = STEP[openWay(state, 2)]
    const target = {
      x: state.player.x + dx * 2,
      y: state.player.y + dy * 2,
    }
    expect(tileAhead(state, target)).toEqual({ ...target, isGoal: true })
  })

  it('should point at the stairs on the way to another deck', () => {
    const p = atStairs('deck')
    const [stairs] = p.state.ship.stairs
    const { x, y, to } = stairs!
    expect(tileAhead(p.state, to)).toEqual({ x, y, isGoal: true })
  })

  it('should point along the walk when the goal is far away', () => {
    const state = exploringSession().getState()
    const muster = state.ship.rooms.find(room => room.kind === 'muster')!
    const target = { x: muster.x + 1, y: muster.y + 1 }
    const route = routeTo(state, target)
    expect(route.length).toBeGreaterThan(6)

    expect(tileAhead(state, target)).toEqual({ ...route[4], isGoal: false })
  })

  it('should hang over the goal once it is in sight', () => {
    expect(arrowPose({ x: 0, y: 0 }, { x: 3, y: 2 }, true, 1)).toEqual({
      texture: 'straight',
      angle: 90,
      x: 56,
      y: 18,
    })
  })

  it.each([
    ['who is right above it', { x: 48, y: 16 }],
    ['on the way there from above', { x: 48, y: 8 }],
    ['who goes past it, one row above', { x: 32, y: 16 }],
  ])('should hang under the goal for someone %s', (_, player) => {
    expect(arrowPose(player, { x: 3, y: 2 }, true, 1)).toEqual({
      texture: 'straight',
      angle: -90,
      x: 56,
      y: 62,
    })
  })

  it.each([
    { way: 'right', ahead: { x: 5, y: 0 }, texture: 'straight', angle: 0 },
    { way: 'down', ahead: { x: 0, y: 5 }, texture: 'straight', angle: 90 },
    { way: 'up', ahead: { x: 0, y: -5 }, texture: 'straight', angle: -90 },
    { way: 'down right', ahead: { x: 5, y: 5 }, texture: 'slanted', angle: 0 },
    { way: 'up left', ahead: { x: -5, y: -5 }, texture: 'slanted', angle: 180 },
  ])('should turn $way', ({ ahead, texture, angle }) => {
    const pose = arrowPose({ x: 0, y: 0 }, ahead, false, 0)
    expect(pose.texture).toBe(texture)
    expect((pose.angle + 360) % 360).toBe((angle + 360) % 360)
  })
})
