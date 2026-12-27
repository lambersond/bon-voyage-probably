import {
  deckAt,
  paceOf,
  satisfaction,
  WATER,
  watchAt,
  type ConditionId,
  type GameState,
  type Watch,
} from '@/core'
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

/** Why nobody minds a guest where none should be, on a deck of this number. */
const BLIND: Record<NonNullable<Watch['blind']>, (deck: number) => string> = {
  dark: () => 'Too dark to be noticed',
  friends: deck => `Deck ${deck} knows you`,
  laundry: () => 'Nobody looks in here',
  sticker: () => 'Your sticker is good here',
}

/** What it costs to be where the player is, or why it costs nothing. */
const watchOf = (state: GameState) => {
  const { player, ship } = state
  const { every, blind } = watchAt(state, player)
  if (every > 0) return [`Noticed: ${paceOf(every)}`]
  return blind ? [BLIND[blind](deckAt(ship, player).number)] : []
}

/** What else there is to know right now. A countdown has its own banner. */
export const chipsOf = (state: GameState) => {
  const { conditions, ship } = state
  const satisfied = satisfaction(ship)
  return [
    ...watchOf(state),
    ...CONDITIONS.filter(([id]) => conditions.includes(id)).map(
      ([, label]) => label,
    ),
    ...(satisfied > 0 ? [`Satisfied: ${satisfied}%`] : []),
  ]
}
