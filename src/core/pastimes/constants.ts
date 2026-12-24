import type { PastimeId } from '../types'
import type { Pastime } from './types'

export const PASTIMES: Record<PastimeId, Pastime> = {
  railing: { label: 'Leaning on the railing', stop: 'Step back' },
  swim: { label: 'Swimming', stop: 'Get out' },
  poolside: { label: 'Sitting by the pool', stop: 'Get up' },
  deckChair: { label: 'Lying on a deck chair', stop: 'Get up' },
  chair: { label: 'Sitting down', stop: 'Get up' },
}

/** Minutes after which there is something to say about it, then every hour. */
export const REMARKS_AT: readonly number[] = [4, 16, 34]
