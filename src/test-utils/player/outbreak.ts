import { awake } from './awake'
import type { Player } from './player'

const ONE_PM = 13 * 60

/** Someone who has just been told about zombies, on a day without more. */
export function outbreak(seed: string): Player {
  const p = awake(seed)
  const sys = p.state.sys as object
  const sched = [{ id: 'zombies', from: 0, to: ONE_PM + 60 }]
  p.state = {
    ...p.state,
    clock: ONE_PM,
    sys: { ...sys, sched, lastIncident: 0 },
  }
  p.act({ t: 'wait' })
  if (p.state.dialogue?.incident !== 'zombies') {
    throw new Error('Nobody had the shrimp')
  }
  while (p.state.dialogue) p.answer((_, open) => open[0]!)
  return p
}
