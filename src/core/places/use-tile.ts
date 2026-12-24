import { open, type Ctx } from '../context'
import { settleDown } from '../pastimes'
import { ahead } from './rest'

/** The railing is for leaning on. The pool leaves a choice. */
export function useTile(c: Ctx, tile: 'pool' | 'railing') {
  if (tile === 'pool') open(c, 'pool')
  else settleDown(c, 'railing', ahead(c))
}
