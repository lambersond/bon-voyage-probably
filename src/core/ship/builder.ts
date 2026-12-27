import { isDoor, isOpenTile, isStairs } from '../grid'
import type { Rng } from '../rng'
import type { Npc, Prop, PropKind, Room, TileKind } from '../types'
import type { Rect } from './types'

/** A random draw that does not work out. The next attempt draws anew. */
export class Retry extends Error {}

/** What an attempt makes, or undefined when a draw does not work out. */
export function orUndefined<T>(attempt: () => T): T | undefined {
  try {
    return attempt()
  } catch (error) {
    if (error instanceof Retry) return undefined
    throw error
  }
}

/**
 * Takes the eight tiles around one, clockwise from the top left, true where
 * free. Whether those that touch its sides stay connected without it.
 */
function isPassable(ring: boolean[]): boolean {
  const start = ring.indexOf(false)
  if (start === -1) return true
  let groups = 0
  let hasSide = false
  for (let k = 1; k <= 8; k++) {
    const at = (start + k) % 8
    if (!ring[at]) {
      if (hasSide) groups++
      hasSide = false
    } else if (at % 2 === 1) hasSide = true
  }
  return groups === 1
}

function longestRun(line: number[], test: (i: number) => boolean): number[] {
  let best: number[] = []
  let run: number[] = []
  for (const i of line) {
    run = test(i) ? [...run, i] : []
    if (run.length > best.length) best = run
  }
  return best
}

/** A deck in the making. Tiles are known by their index. */
export class Builder {
  readonly tiles: TileKind[]
  /** Rings from the edge of the ship. 0 is sea, 1 the outer skin. */
  readonly depth: Uint8Array
  readonly rooms: Room[] = []
  readonly props: Prop[] = []
  readonly npcs: Npc[] = []
  /** Solid props and people. */
  readonly taken: Uint8Array
  /** Any prop, solid or not. */
  readonly used: Uint8Array

  constructor(
    readonly r: Rng,
    readonly width: number,
    readonly height: number,
    /** The number of the deck. */
    readonly number: number,
  ) {
    this.tiles = Array.from({ length: width * height }, () => 'sea')
    this.depth = new Uint8Array(width * height)
    this.taken = new Uint8Array(width * height)
    this.used = new Uint8Array(width * height)
  }

  at = (x: number, y: number) => y * this.width + x

  fill(rect: Rect, tile: TileKind) {
    for (const i of this.cells(rect)) this.tiles[i] = tile
  }

  cells(rect: Rect): number[] {
    const out: number[] = []
    for (let y = rect.y; y < rect.y + rect.h; y++) {
      for (let x = rect.x; x < rect.x + rect.w; x++) out.push(this.at(x, y))
    }
    return out
  }

  around = (i: number) => [i - this.width, i + 1, i + this.width, i - 1]

  isFree = (i: number) => isOpenTile(this.tiles[i]) && this.taken[i] === 0

  /**
   * Local rule that keeps the ship walkable: a solid thing may not sit beside
   * a door or stairs, split the free tiles around it, or box in a neighbor.
   */
  canBlock(i: number): boolean {
    if (!this.isClear(i)) return false
    const w = this.width
    const boxesIn = (n: number) =>
      (this.taken[n] === 1 || this.isFree(n)) &&
      !this.around(n).some(m => m !== i && this.isFree(m))
    if (this.around(i).some(n => boxesIn(n))) return false
    return isPassable(
      [-w - 1, -w, -w + 1, 1, w + 1, w, w - 1, -1].map(o => this.isFree(i + o)),
    )
  }

  put(kind: PropKind, i: number, room: Room, solid = true) {
    const count = this.props.filter(p => p.kind === kind).length
    this.props.push({
      id: `${kind}${count + 1}`,
      kind,
      x: i % this.width,
      y: Math.floor(i / this.width),
      solid,
      roomId: room.id,
    })
    this.used[i] = 1
    if (solid) this.taken[i] = 1
  }

  /** Free floor of a room, tiles against the top wall first, then the rest. */
  spots(room: Room): number[] {
    const top: number[] = []
    const edge: number[] = []
    const middle: number[] = []
    for (const i of this.r.shuffle(this.cells(room))) {
      const y = Math.floor(i / this.width)
      const x = i % this.width
      if (y === room.y) top.push(i)
      else if (
        x === room.x ||
        x === room.x + room.w - 1 ||
        y === room.y + room.h - 1
      ) {
        edge.push(i)
      } else middle.push(i)
    }
    return [...top, ...edge, ...middle]
  }

  place(kind: PropKind, room: Room, count: number, order = this.spots(room)) {
    let placed = 0
    for (const i of order) {
      if (placed >= count) break
      if (!this.canBlock(i)) continue
      this.put(kind, i, room)
      placed++
    }
    return placed
  }

  require(kind: PropKind, room: Room, count = 1) {
    if (this.place(kind, room, count) < count) {
      throw new Retry(`${kind} in ${room.kind}`)
    }
  }

  /** A run of the same solid prop along a wall, such as a counter. */
  row(kind: PropKind, room: Room, min: number, max: number) {
    const best = this.longestWall(room, max)
    const length = Math.min(max, Math.max(min, best.length - 1))
    const offset = this.r.int(0, Math.max(0, best.length - length))
    const placed = this.place(kind, room, length, best.slice(offset))
    if (placed < min) throw new Retry(`${kind} row`)
  }

  /** The same along the top wall only, for things with a front. */
  line(kind: PropKind, room: Room, min: number, max: number) {
    const top = this.cells({ ...room, h: 1 })
    const run = longestRun(top, i => this.isClear(i))
    const length = Math.min(max, run.length)
    const offset = this.r.int(0, run.length - length)
    const placed = this.place(kind, room, length, run.slice(offset))
    if (placed < min) throw new Retry(`${kind} line`)
  }

  /** Longest clear stretch of wall. Settles for the first with `enough`. */
  private longestWall({ x, y, w, h }: Room, enough: number): number[] {
    const top = this.cells({ x, y, w, h: 1 })
    const others = [
      this.cells({ x, y: y + h - 1, w, h: 1 }),
      this.cells({ x, y, w: 1, h }),
      this.cells({ x: x + w - 1, y, w: 1, h }),
    ]
    let best: number[] = []
    for (const line of [top, ...this.r.shuffle(others)]) {
      const run = longestRun(line, i => this.isClear(i))
      if (run.length > best.length) best = run
      if (best.length >= enough) break
    }
    return best
  }

  private isClear = (i: number) =>
    this.isFree(i) && !this.used[i] && !this.isByDoor(i)

  private isByDoor = (i: number) =>
    this.around(i).some(n => isDoor(this.tiles[n]) || isStairs(this.tiles[n]))
}
