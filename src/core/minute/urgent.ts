import { SYMPTOMS } from '../content'
import {
  isOutside,
  setCondition,
  toast,
  type Ctx,
  type UrgentKind,
} from '../context'
import { nearestTile, isIndoors } from './way-finding'

const LAST_CALL = 'Five minutes left.'

export function countdown(c: Ctx) {
  const { s, y } = c
  if (!y.urgent || !s.urgent) return
  const minutesLeft = y.urgent.until - s.clock
  s.urgent = { ...s.urgent, minutesLeft: Math.max(0, minutesLeft) }
  if (y.urgent.kind === 'wave') watchTheDoor(c)
  const symptom = SYMPTOMS[minutesLeft]
  if (y.urgent.kind === 'fee' && symptom) toast(c, symptom)
  if (minutesLeft === 5) toast(c, `${LAST_CALL} ${s.urgent.label}.`)
  if (minutesLeft > 0) return
  const { kind } = y.urgent
  clearUrgent(c)
  c.book.timeUp[kind](c)
}

/** A wave needs no label or target: it knows where indoors is. */
export function setUrgent(
  c: Ctx,
  kind: UrgentKind,
  label: string,
  minutes: number,
  target?: number,
) {
  c.y.urgent = { kind, until: c.s.clock + minutes }
  c.s.urgent = { label, minutesLeft: minutes, target: pointAt(c, target) }
  if (kind === 'wave') watchTheDoor(c)
  if (kind === 'toilet') setCondition(c, 'urgent', true)
}

function pointAt(c: Ctx, tile: number | undefined) {
  const { width } = c.s.ship
  return tile === undefined
    ? undefined
    : { x: tile % width, y: Math.floor(tile / width) }
}

/** Says whether the player is safe from the wave, and where to go if not. */
export function watchTheDoor(c: Ctx) {
  const { urgent } = c.s
  if (!urgent) return
  c.s.urgent = isOutside(c)
    ? {
        ...urgent,
        label: 'Big wave: get indoors',
        target: pointAt(c, nearestTile(c, i => isIndoors(c, i)).at),
      }
    : { ...urgent, label: 'Big wave: stay indoors', target: undefined }
}

export function clearUrgent(c: Ctx) {
  // One action can pass both the last call and the end. Then nobody needs it.
  c.ev = c.ev.filter(e => e.t !== 'toast' || !e.text.startsWith(LAST_CALL))
  c.y.urgent = undefined
  c.s.urgent = undefined
  setCondition(c, 'urgent', false)
}
