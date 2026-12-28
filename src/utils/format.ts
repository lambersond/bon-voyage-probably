import type { DeathCause, Outcome } from '@/core/types'

const CAUSES: Record<DeathCause, string> = {
  dehydration: 'Dehydration',
  norovirus: 'Norovirus',
  foodPoisoning: 'Food poisoning',
  overboard: 'Fell overboard',
  murderedByCrew: 'Met the crew in private',
  rogueWave: 'Rogue wave',
  iceberg: 'Iceberg',
  injury: 'Injury',
  satisfied: 'Customer satisfaction',
}

export const causeName = (cause: DeathCause) => CAUSES[cause]

const OUTCOMES: Record<Outcome, string> = {
  survived: 'Survived',
  died: 'Died',
  abandoned: 'Wandered off',
}

export const outcomeName = (outcome: Outcome) => OUTCOMES[outcome]

/** Groups thousands without any locale, so server and browser agree. */
export const formatScore = (score: number) =>
  String(score || 0).replaceAll(/\B(?=(\d{3})+(?!\d))/g, ',')

const MONTHS = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')

export const formatDate = (date: Date) =>
  `${MONTHS[date.getUTCMonth()]} ${date.getUTCDate()}, ${date.getUTCFullYear()}`
