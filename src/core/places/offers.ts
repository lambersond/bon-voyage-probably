import { goalOffers } from '../goals'
import { pass } from '../minute'
import type { Ctx, SceneChoice } from '../context'

export const leave = (label = 'Leave it'): SceneChoice => ({
  label,
  run: () => {},
})

/** Anything slow is off the table while a countdown is running. */
export const busy = (c: Ctx) => c.y.urgent !== undefined

export const offers = (c: Ctx, via: string): SceneChoice[] =>
  goalOffers(c, via).map(o => ({
    label: o.label,
    hint: o.hint,
    disabled: o.disabled,
    run: q => o.run(q, pass),
  }))

export const withLeave = (choices: SceneChoice[], label?: string) =>
  choices.length > 0 ? [...choices, leave(label)] : []
