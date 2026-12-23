import { PROP_TEXT } from '../content'
import type { Ctx } from '../context'

/** A line about a thing. It changes as you get to know more people. */
export const prose = (c: Ctx, key: string, n: number) => {
  const list = PROP_TEXT[key]!
  return list[(n + c.y.met.length) % list.length]!
}
