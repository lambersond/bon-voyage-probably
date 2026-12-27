import { ACHIEVEMENTS } from '../achievements'
import { lookup } from '../grid'
import { carries, flag, has } from './read'
import type { ConditionId, ItemId, Prop, PropKind, Room } from '../types'
import type { Ctx } from './types'

export const setFlag = (c: Ctx, name: string, value = 1) => {
  c.y.flags[name] = value
}

export function setCondition(c: Ctx, id: ConditionId, on: boolean) {
  if (has(c, id) === on) return
  c.s.conditions = on
    ? [...c.s.conditions, id]
    : c.s.conditions.filter(q => q !== id)
  c.ev.push({ t: 'condition', id, on })
}

/** Puts something into the bag. One of each is enough. */
export function take(c: Ctx, id: ItemId) {
  if (carries(c, id)) return
  c.s.bag = [...c.s.bag, id]
  c.ev.push({ t: 'item', id, got: true })
}

/** Whatever is used up or given away. */
export function part(c: Ctx, id: ItemId) {
  if (!carries(c, id)) return
  c.s.bag = c.s.bag.filter(q => q !== id)
  c.ev.push({ t: 'item', id, got: false })
}

export const toast = (c: Ctx, text: string) => {
  c.ev.push({ t: 'toast', text })
}

/** Minutes for which nobody else says anything that can wait. */
const HUSH = 3

/**
 * Something that nobody has to hear. False if it was not said, because
 * something else has just been. Whoever is sure says it anyway.
 */
export function remark(c: Ctx, text: string, isSure = false) {
  const { clock } = c.s
  if (!isSure && flag(c, 'hushUntil') > clock) return false
  setFlag(c, 'hushUntil', clock + HUSH)
  toast(c, text)
  return true
}

/** A warning. It also ends a rest, or a swim until the next stroke. */
export function warn(c: Ctx, text: string) {
  c.s.pastime = undefined
  toast(c, text)
}

/** A warning about this very moment. It goes before all other messages. */
export function warnNow(c: Ctx, text: string) {
  c.s.pastime = undefined
  c.ev.push({ t: 'toast', text, isUrgent: true })
}

export function award(c: Ctx, id: string) {
  if (c.y.awards.includes(id)) return
  if (!ACHIEVEMENTS.some(a => a.id === id)) throw new Error(`award ${id}`)
  c.y.awards = [...c.y.awards, id]
  c.ev.push({ t: 'achievement', id })
}

export function addProps(c: Ctx, kind: PropKind, tiles: number[]) {
  const { ship } = c.s
  if (tiles.length === 0) return
  const made = tiles.map((i, n): Prop => {
    const x = i % ship.width
    const y = Math.floor(i / ship.width)
    return {
      id: `${kind}-${c.s.clock}-${n}`,
      kind,
      x,
      y,
      solid: false,
      roomId: ship.rooms[lookup(ship).room[i]! - 1]?.id ?? 'outerDeck',
    }
  })
  c.s.ship = { ...ship, props: [...ship.props, ...made] }
  c.ev.push({ t: 'shipChanged' })
}

export function removeProps(c: Ctx, match: (p: Prop) => boolean) {
  const { ship } = c.s
  const props = ship.props.filter(p => !match(p))
  if (props.length === ship.props.length) return
  c.s.ship = { ...ship, props }
  c.ev.push({ t: 'shipChanged' })
}

/** Unlocks rooms for the rest of the day. */
export function unlock(c: Ctx, test: (room: Room) => boolean) {
  const { ship } = c.s
  const opens = (room: Room) => room.locked === true && test(room)
  if (!ship.rooms.some(r => opens(r))) return
  const rooms = ship.rooms.map(r => (opens(r) ? { ...r, locked: false } : r))
  c.s.ship = { ...ship, rooms }
  c.ev.push({ t: 'shipChanged' })
}
