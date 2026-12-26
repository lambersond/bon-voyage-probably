import { Retry, type Builder } from './builder'
import type { Rng } from '../rng'
import type { TileKind } from '../types'
import type { BlockStyle, Cut, Rect, Strip } from './types'

/** Smallest depth of a strip of rooms. */
const MIN_DEPTH = 3
const MAX_DEPTH = 7.5
/** A corridor takes up one tile and the walls on both sides of it. */
const LANE = 3

/** Split a length into parts of at least `min`, unevenly. */
function split(r: Rng, total: number, parts: number, min: number) {
  const out = Array.from({ length: parts }, () => min)
  let spare = total - min * parts
  if (spare < 0) throw new Retry('split')
  const even = Math.floor((spare * 2) / (parts * 3))
  for (let i = 0; i < parts; i++) out[i]! += even
  spare -= even * parts
  while (spare-- > 0) out[r.int(0, parts - 1)]!++
  return out
}

/** Rectangles inside `box`, given along and across the way it is divided. */
const frame =
  (box: Rect, across: boolean) =>
  (u: number, v: number, du: number, dv: number): Rect =>
    across
      ? { x: box.x + u, y: box.y + v, w: du, h: dv }
      : { x: box.x + v, y: box.y + u, w: dv, h: du }

/** Which way the corridors run, and how many there are. */
function drawLanes(r: Rng, inner: Rect) {
  const options: { across: boolean; lanes: number }[] = []
  for (const across of [true, false]) {
    const size = across ? inner.h : inner.w
    for (const lanes of [1, 2, 3]) {
      const thick = (size - lanes * LANE) / (lanes + 1)
      if (thick >= MIN_DEPTH && thick <= MAX_DEPTH) {
        options.push({ across, lanes })
      }
    }
  }
  return r.pick(options)
}

function drawLaneWidths(r: Rng, lanes: number, deep: number): number[] {
  let spare = deep - lanes * LANE - (lanes + 1) * MIN_DEPTH
  return Array.from({ length: lanes }, () => {
    if (spare > lanes + 1 && r.chance(75)) {
      spare--
      return 2
    }
    return 1
  })
}

function drawCutCount(r: Rng, along: number): number {
  if (along >= 20) return r.int(1, 2)
  return along >= 15 ? r.int(0, 1) : 0
}

/** Cross passages cut every strip and lead to the open deck on both sides. */
function drawCuts(r: Rng, along: number, least: number): Cut[] {
  const cuts: Cut[] = []
  const wanted = Math.max(least, drawCutCount(r, along))
  for (let tries = 0; cuts.length < wanted && tries < 20; tries++) {
    const w = r.chance(60) ? 2 : 1
    const u = r.int(5, along - 6 - w)
    if (cuts.every(c => u > c.u + c.w + 7 || u + w + 7 < c.u)) {
      cuts.push({ u, w })
    }
  }
  return cuts.toSorted((p, q) => p.u - q.u)
}

function addCorridor(b: Builder, rect: Rect, floor: TileKind) {
  b.fill(rect, floor)
  b.rooms.push({
    id: `corridor${b.rooms.length + 1}`,
    kind: 'corridor',
    name: 'Corridor',
    ...rect,
  })
}

const GUEST_BLOCK: BlockStyle = { floor: 'carpet', isClosed: false }

/**
 * Fill one block of a deck with corridors, leaving strips for rooms. If there
 * is no open deck around it, the corridors have to lead to each other.
 */
export function planBlock(
  b: Builder,
  block: Rect,
  { floor, isClosed } = GUEST_BLOCK,
): Strip[] {
  const { r } = b
  if (b.cells(block).some(i => b.depth[i]! < 3)) throw new Retry('overhang')
  b.fill(block, 'wall')
  const inner = {
    x: block.x + 1,
    y: block.y + 1,
    w: block.w - 2,
    h: block.h - 2,
  }
  const { across, lanes } = drawLanes(r, inner)
  const along = across ? inner.w : inner.h
  const deep = across ? inner.h : inner.w
  const rect = frame(inner, across)
  const widths = drawLaneWidths(r, lanes, deep)
  const used = widths.reduce((sum, w) => sum + w + 2, 0)
  const thick = split(r, deep - used, lanes + 1, MIN_DEPTH)
  const cuts = drawCuts(r, along, isClosed && lanes > 1 ? 1 : 0)

  const corridors: Rect[] = []
  const strips: Strip[] = []
  let v = 0
  for (const [lane, depth] of thick.entries()) {
    let u = 0
    for (const cut of [...cuts, { u: along + 1, w: 0 }]) {
      strips.push({ ...rect(u, v, cut.u - 1 - u, depth), across })
      u = cut.u + cut.w + 1
    }
    v += depth + 1
    const width = widths[lane]
    if (width === undefined) continue
    corridors.push(rect(0, v, along, width))
    v += width + 1
  }
  for (const cut of cuts) corridors.push(rect(cut.u, 0, cut.w, deep))
  for (const corridor of corridors) addCorridor(b, corridor, floor)
  return strips.flatMap(s => halve(r, s))
}

/** Deep strips may hold two shallow rooms back to back for part of the way. */
function halve(r: Rng, s: Strip): Strip[] {
  const { across } = s
  const depth = across ? s.h : s.w
  const length = across ? s.w : s.h
  if (depth < 7) return [s]
  const rect = frame(s, across)
  const thin =
    length < 9 ? length : r.pick([4, 5, Math.floor(length / 2), length])
  const first = r.int(3, depth - 4)
  const from = r.chance(50) ? 0 : length - thin
  const out = [
    { ...rect(from, 0, thin, first), across },
    { ...rect(from, first + 1, thin, depth - first - 1), across },
  ]
  if (thin < length) {
    const rest = length - thin - 1
    if (rest < 3) return [s]
    out.push({ ...rect(from === 0 ? thin + 1 : 0, 0, rest, depth), across })
  }
  return out
}
