import {
  blockersOf,
  DIRS,
  endOf,
  isOnTheWay,
  isWater,
  isZombie,
  roomAt,
  STEP,
  step,
  stepFrom,
  type Action,
  type Dir,
  type GameEvent,
  type GameState,
  type PropKind,
  type Spot,
  type TileKind,
} from '@/core'
import type { Picker, TileTest, Way } from './types'

const isBeside = (spot: Spot, x: number, y: number) =>
  Math.abs(spot.x - x) + Math.abs(spot.y - y) === 1

/** Plays a run while keeping the log and everything that happened. */
export class Player {
  state: GameState
  log: Action[] = []
  events: GameEvent[] = []
  onStep?: (before: GameState, action: Action, after: GameState) => void

  constructor(state: GameState) {
    this.state = state
  }

  get over() {
    return this.state.result !== undefined
  }

  act(action: Action) {
    const before = this.state
    const next = step(before, action)
    if (next.state !== before) this.log.push(action)
    this.state = next.state
    this.events.push(...next.events)
    this.onStep?.(before, action, next.state)
    return next.state !== before
  }

  /** The way to the nearest tile that passes, around puddles and zombies. */
  toward(test: TileTest): Way | undefined {
    const { ship } = this.state
    const puddles = ship.props.filter(p => p.kind === 'puddle')
    const avoid = new Set(
      [...puddles, ...blockersOf(this.state)].map(p => p.y * ship.width + p.x),
    )
    const clear = this.search(test, avoid)
    return clear ?? (avoid.size > 0 ? this.search(test, new Set()) : undefined)
  }

  /** Further down the restricted area only if there is no other way. */
  private search(test: TileTest, avoid: ReadonlySet<number>): Way | undefined {
    const { player, ship } = this.state
    const end = endOf(ship, player)
    const near = this.searchTo(end, test, avoid)
    const isAll = end === ship.tiles.length
    return near ?? (isAll ? undefined : this.searchTo(Infinity, test, avoid))
  }

  private searchTo(
    end: number,
    test: TileTest,
    avoid: ReadonlySet<number>,
  ): Way | undefined {
    const { ship, player } = this.state
    if (test(player.x, player.y)) return { steps: 0 }
    const { width } = ship
    const start = player.y * width + player.x
    const steps = new Int16Array(ship.tiles.length).fill(-1)
    const first = new Int8Array(ship.tiles.length)
    const queue = [start]
    steps[start] = 0
    for (const at of queue) {
      const here = { x: at % width, y: Math.floor(at / width) }
      for (const [n, dir] of DIRS.entries()) {
        const next = stepFrom(ship, here, dir)
        const to = next.y * width + next.x
        const isKnown = to >= end || steps[to] !== -1 || avoid.has(to)
        if (isKnown || !isOnTheWay(this.state, here, next)) continue
        steps[to] = steps[at]! + 1
        first[to] = at === start ? n : first[at]!
        if (test(next.x, next.y)) {
          return { dir: DIRS[first[to]], steps: steps[to] }
        }
        queue.push(to)
      }
    }
    return undefined
  }

  /** The way to stand next to the nearest of these, on dry land. */
  towardAny(spots: Spot[]): Way | undefined {
    const { ship } = this.state
    const { width } = ship
    const beside = new Set(
      spots.flatMap(({ x, y }) =>
        Object.values(STEP).map(([dx, dy]) => (y + dy) * width + x + dx),
      ),
    )
    return this.toward(
      (x, y) => beside.has(y * width + x) && !isWater(ship, x, y),
    )
  }

  /** One step, past anybody in the way who would bite. */
  go(dir: Dir) {
    const { player, ship } = this.state
    const x = player.x + STEP[dir][0]
    const y = player.y + STEP[dir][1]
    this.act({ t: 'move', dir })
    const isBlocked = this.zombies().some(n => n.x === x && n.y === y)
    if (isBlocked && this.state.ship === ship) this.act({ t: 'interact' })
  }

  /** Walk one step, or face and use the target. True when used. */
  approach(targets: Spot[]): boolean {
    const way = this.towardAny(targets)
    if (!way) throw new Error('no way there')
    if (way.dir) {
      this.go(way.dir)
      return false
    }
    const { x, y } = this.state.player
    const goal = targets.find(t => isBeside(t, x, y))!
    const dir = DIRS.find(
      d => goal.x === x + STEP[d][0] && goal.y === y + STEP[d][1],
    )!
    this.act({ t: 'face', dir })
    if (this.state.phase === 'explore') this.act({ t: 'interact' })
    return true
  }

  /** Things of a kind that are in order. */
  props(kind: PropKind, roomKind?: string) {
    const { ship } = this.state
    return ship.props.filter(
      p =>
        p.kind === kind &&
        !p.isBroken &&
        (!roomKind ||
          ship.rooms.find(r => r.id === p.roomId)?.kind === roomKind),
    )
  }

  /** The tiles of a kind that have nothing on them. */
  tiles(kind: TileKind): Spot[] {
    const { tiles, width, props } = this.state.ship
    return tiles
      .flatMap((tile, i) =>
        tile === kind ? [{ x: i % width, y: Math.floor(i / width) }] : [],
      )
      .filter(({ x, y }) => !props.some(p => p.x === x && p.y === y))
  }

  npc(id: string) {
    return this.state.ship.npcs.filter(n => n.id === id)
  }

  zombies() {
    return this.state.ship.npcs.filter(n => isZombie(n))
  }

  earned(achievement: string) {
    return this.events.some(e => e.t === 'achievement' && e.id === achievement)
  }

  here() {
    const { ship, player } = this.state
    return roomAt(ship, player.x, player.y)?.kind
  }

  /** Read to the last page. Answers with the choice that `pick` takes. */
  answer(pick: Picker) {
    const d = this.state.dialogue
    if (!d) return
    if (d.page < d.pages.length - 1 || d.choices.length === 0) {
      this.act({ t: 'advance' })
      return
    }
    const labels = d.choices.map(q => q.label)
    const open = d.choices.flatMap((q, i) => (q.disabled ? [] : [i]))
    const i = pick(labels, open)
    if (!open.includes(i)) {
      throw new Error(
        `No such answer to "${d.pages.at(-1)}": ${labels.join(', ')}`,
      )
    }
    this.act({ t: 'choose', i })
  }
}
