import type { Stats } from '@/core'

export type MeterStat = Exclude<keyof Stats, 'money'>

export interface Change {
  delta: number
  /** Counts up, so equal changes in a row still show. */
  id: number
}

export type Changes = Partial<Record<keyof Stats, Change>>
