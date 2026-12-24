import { STEP } from '../grid'
import { settleDown } from '../pastimes'
import { busy } from './offers'
import type { Ctx, SceneChoice } from '../context'
import type { PastimeId } from '../types'

/** The tile in front of the player. */
export function ahead({ s }: Ctx) {
  const { x, y, facing } = s.player
  const [dx, dy] = STEP[facing]
  return { x: x + dx, y: y + dy }
}

/** A choice to settle down, on the thing ahead or on another one nearby. */
export const rest = (
  c: Ctx,
  id: PastimeId,
  label: string,
  hint: string,
  at = ahead(c),
): SceneChoice => ({
  label,
  hint,
  disabled: busy(c),
  run: q => settleDown(q, id, at),
})
