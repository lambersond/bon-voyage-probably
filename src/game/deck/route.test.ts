import { legTo, routeTo } from './route'
import { deckAt, isWalkable, type GameState } from '@/core'
import {
  clearTiles,
  exploringSession,
  openWay,
} from '@/test-utils/client/sessions'

const setUp = (seed?: string) => {
  const state = exploringSession(seed).getState()
  const toilet = state.ship.props.find(
    ({ kind, roomId, solid }) =>
      kind === 'toilet' && solid && roomId.includes('restroom'),
  )
  return { state, toilet: toilet ?? state.ship.props[0]! }
}

const gap = (a: { x: number; y: number }, b: { x: number; y: number }) =>
  Math.abs(a.x - b.x) + Math.abs(a.y - b.y)

/** Steps that skip a tile or enter a wall. */
const brokenSteps = (state: GameState, route: { x: number; y: number }[]) =>
  route.filter(
    (tile, i) =>
      gap(tile, route[i - 1] ?? state.player) !== 1 ||
      !isWalkable(state, tile.x, tile.y),
  )

/** Somebody green on this tile. */
const withZombie = (state: GameState, { x, y }: { x: number; y: number }) => {
  const { ship } = state
  const zombie = { ...ship.npcs[0]!, x, y, undead: 'roaming' as const }
  return { ...state, ship: { ...ship, npcs: [...ship.npcs, zombie] } }
}

describe('game/deck/route', () => {
  it('should walk straight across open floor', () => {
    const { state } = setUp()
    const { player } = state
    const dir = openWay(state, 2)
    const far = clearTiles(state, dir)
    const sign = dir === 'left' || dir === 'up' ? -1 : 1
    const isAcross = dir === 'left' || dir === 'right'
    const goal = {
      x: player.x + (isAcross ? sign * far : 0),
      y: player.y + (isAcross ? 0 : sign * far),
    }

    const route = routeTo(state, goal)

    expect(route).toHaveLength(far)
    expect(route.at(-1)).toEqual(goal)
  })

  it('should stop next to a goal that cannot be entered', () => {
    const { state, toilet } = setUp()

    const route = routeTo(state, toilet)

    expect(route.length).toBeGreaterThan(3)
    expect(gap(route.at(-1)!, toilet)).toBe(1)
    expect(brokenSteps(state, route)).toEqual([])
  })

  it('should go around a zombie, unless that takes too long', () => {
    const { state, toilet } = setUp('detour')
    const usual = routeTo(state, toilet)

    const routes = usual.map(tile => routeTo(withZombie(state, tile), toilet))
    const around = routes.filter((route, i) =>
      route.every(tile => gap(tile, usual[i]!) > 0),
    )
    const longest = Math.max(...routes.map(route => route.length))

    expect(routes.filter(route => gap(route.at(-1)!, toilet) !== 1)).toEqual([])
    expect(around.length).toBeGreaterThan(usual.length / 3)
    expect(longest).toBeLessThanOrEqual(usual.length + 6)
  })

  it('should go straight on when zombies let the player through', () => {
    const { state, toilet } = setUp('chase')
    const bitten: GameState = { ...state, conditions: ['bitten'] }
    const usual = routeTo(bitten, toilet)
    for (const tile of usual)
      expect(routeTo(withZombie(bitten, tile), toilet)).toEqual(usual)
  })

  it('should give up on a place nobody can reach', () => {
    const { state } = setUp()
    expect(routeTo(state, { x: 0, y: 0 })).toEqual([])
  })

  it('should not lead home through a deck further down', () => {
    // On both of these ships, the lift at the bottom would be a shortcut.
    const ways = ['way-3', 'way-4'].map(seed => {
      const { state } = setUp(seed)
      const { player, ship } = state
      const { to } = ship.stairs.find(q => deckAt(ship, q.to).number === 12)!
      const below: GameState = { ...state, player: { ...player, ...to } }
      const route = routeTo(below, ship.spawn)
      return new Set(route.map(spot => deckAt(ship, spot).number))
    })
    expect(ways).toEqual([new Set([11, 10, 9]), new Set([11, 10, 9])])
  })

  it('should lead to the stairs first when the goal is on another deck', () => {
    const { state } = setUp()
    const { player, ship } = state
    const [down, up] = ship.stairs
    const foot = { x: down!.x, y: down!.y + 1 }
    const whole = routeTo(state, up!)
    expect(whole).toContainEqual(down!.to)

    const { route, goal } = legTo(state, up!)

    expect(goal).toBe(down)
    expect(route.at(-1)).toEqual(foot)
    expect(brokenSteps(state, route)).toEqual([])
    const below: GameState = { ...state, player: { ...player, ...down!.to } }
    expect(legTo(below, foot)).toEqual({ route: [], goal: up })
  })

  it('should be empty for the tile the player stands on', () => {
    const { state } = setUp()
    expect(routeTo(state, state.player)).toEqual([])
  })
})
