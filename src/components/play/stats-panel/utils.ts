import { satisfaction, WATER, type ConditionId, type GameState } from '@/core'
import type { MeterStat } from './types'

/** Words for when a meter gets serious, so color is never the only sign. */
const WARNINGS: Record<MeterStat, (value: number) => string | undefined> = {
  health: value => {
    if (value <= 15) return 'Dying'
    return value <= 35 ? 'Low' : undefined
  },
  hydration: value => {
    if (value < WATER.harms) return 'Parched'
    return value <= 35 ? 'Thirsty' : undefined
  },
  suspicion: value => {
    if (value >= 80) return 'Marked'
    return value >= 50 ? 'Watched' : undefined
  },
}

export const warningFor = (stat: MeterStat, value: number) =>
  WARNINGS[stat](value)

export const dollars = (n: number) => (n < 0 ? `-$${-n}` : `$${n}`)

const CONDITIONS: readonly (readonly [ConditionId, string])[] = [
  ['norovirus', 'Norovirus'],
  ['foodPoisoning', 'Food poisoning'],
  ['bitten', 'Turning green'],
  ['dark', 'Power cut'],
]

/** What else there is to know right now. A countdown has its own banner. */
export const chipsOf = ({ conditions, ship }: GameState) => {
  const satisfied = satisfaction(ship)
  return [
    ...CONDITIONS.filter(([id]) => conditions.includes(id)).map(
      ([, label]) => label,
    ),
    ...(satisfied > 0 ? [`Satisfied: ${satisfied}%`] : []),
  ]
}
