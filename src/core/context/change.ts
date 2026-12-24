import { ACHIEVEMENTS } from '../achievements'
import { lookup } from '../grid'
import { has } from './read'
import type { ConditionId, Prop, PropKind } from '../types'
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

export const toast = (c: Ctx, text: string) => {
  c.ev.push({ t: 'toast', text })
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
