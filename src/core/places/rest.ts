import { ahead, type Ctx, type SceneChoice } from '../context'
import { settleDown } from '../pastimes'
import { busy } from './offers'
import type { PastimeId } from '../types'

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
