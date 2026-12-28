import { stat } from '../body'
import { removeProps, say, take, toast, type Ctx } from '../context'
import { favorsOf, hear, isSomebodys, LOST, noteOf } from '../favors'
import { ITEMS } from '../items'
import type { Prop } from '../types'

/** Takes a loose thing off the floor, and has a look at it. */
export function pickUp(c: Ctx, prop: Prop) {
  const { id, item } = prop
  if (!item) return
  removeProps(c, p => p.id === id)
  take(c, item)
  say(c, ITEMS[item].name, noteOf(c.s, item))
  const lost = favorsOf(c.s).find(f => LOST[f.id]?.item === item)
  if (lost) hear(c, lost)
  if (!isSomebodys(c.s, prop)) return
  stat(c, 'suspicion', 10)
  toast(c, "That was somebody else's. They're going to report it.")
}
