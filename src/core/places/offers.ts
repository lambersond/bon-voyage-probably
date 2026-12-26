import { goalOffers } from '../goals'
import { pass } from '../minute'
import { payUp } from '../zombies'
import type { Ctx, SceneChoice } from '../context'

export const leave = (label = 'Leave it'): SceneChoice => ({
  label,
  run: () => {},
})

/**
 * Anything slow is off the table while a countdown is running. But whoever has
 * to pay for something may take their time over it.
 */
export const busy = ({ y }: Ctx, cost = 0) =>
  y.urgent !== undefined && !(y.urgent.kind === 'fee' && cost > 0)

/** Lets the time pass. Whoever has just paid for it is cured before that. */
export function spend(c: Ctx, minutes: number) {
  payUp(c)
  pass(c, minutes)
}

export const offers = (c: Ctx, via: string): SceneChoice[] =>
  goalOffers(c, via).map(o => ({
    label: o.label,
    hint: o.hint,
    disabled: o.disabled || busy(c, o.cost),
    run: q => o.run(q, spend),
  }))

export const withLeave = (choices: SceneChoice[], label?: string) =>
  choices.length > 0 ? [...choices, leave(label)] : []
