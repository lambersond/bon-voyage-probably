import { Retry, type Builder } from './builder'
import { FLOORS, NEEDS, ROOM_NAMES } from './constants'
import type { RoomKind } from '../types'
import type { Need, Rect, Slot, Strip } from './types'

const sizeFor = (need: Need, depth: number) =>
  Math.max(need.side, Math.ceil(need.area / depth))

export function packRooms(b: Builder, strips: Strip[]) {
  const { r } = b
  for (let tries = 0; tries < 120; tries++) {
    const slots: Slot[] = strips.map(strip => ({
      strip,
      depth: strip.across ? strip.h : strip.w,
      left: (strip.across ? strip.w : strip.h) + 1,
      rooms: [],
    }))
    const ok = NEEDS.every(need => {
      const open = slots.filter(s => {
        if (s.left < sizeFor(need, s.depth) + 1) return false
        if (need.kind === 'theatre' || need.kind === 'buffet') {
          return s.depth >= 4
        }
        const small = need.area <= 9
        return !(small && s.depth > 5 && r.chance(70))
      })
      if (open.length === 0) return false
      const snug = open.filter(
        s => s.left - sizeFor(need, s.depth) - 1 < 4 || s.rooms.length > 0,
      )
      const slot = r.pick(snug.length > 0 && r.chance(tries) ? snug : open)
      const size = sizeFor(need, slot.depth)
      slot.rooms.push({ kind: need.kind, size })
      slot.left -= size + 1
      return true
    })
    if (!ok) continue
    for (const slot of slots) finishSlot(b, slot)
    return
  }
  throw new Retry('packing')
}

function finishSlot(b: Builder, slot: Slot) {
  const { r } = b
  while (slot.left >= 4 && (slot.rooms.length === 0 || r.chance(75))) {
    const size = slot.left < 8 ? slot.left - 1 : r.int(3, 4)
    const kind = r.chance(20) && size * slot.depth < 24 ? 'restroom' : 'cabin'
    slot.rooms.push({ kind, size })
    slot.left -= size + 1
  }
  const big = slot.rooms.filter(
    q => q.kind !== 'cabin' && q.kind !== 'restroom',
  )
  while (slot.left > 0 && slot.rooms.length > 0) {
    r.pick(big.length > 0 ? big : slot.rooms).size++
    slot.left--
  }
  let u = 0
  for (const { kind, size } of r.shuffle(slot.rooms)) {
    const { x, y, w, h, across } = slot.strip
    addRoom(
      b,
      kind,
      across ? { x: x + u, y, w: size, h } : { x, y: y + u, w, h: size },
    )
    u += size + 1
  }
}

function drawName(b: Builder, kind: RoomKind): string {
  if (kind === 'playerCabin') return 'Your Cabin'
  const names = ROOM_NAMES[kind]
  if (names) return b.r.pick(names)
  // Somebody aboard is looking for Cabin 212. There is none.
  return `Cabin ${b.r.int(3, 8)}${b.rooms.length + 10}`
}

export function addRoom(b: Builder, kind: RoomKind, rect: Rect) {
  const same = b.rooms.filter(q => q.kind === kind).length
  const id = same > 0 ? `${kind}${same + 1}` : kind
  b.rooms.push({ id, kind, name: drawName(b, kind), ...rect })
  b.fill(rect, FLOORS[kind] ?? 'floor')
}
