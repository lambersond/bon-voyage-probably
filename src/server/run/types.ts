import type { run } from '../db/schema'
import type { RunResult } from '@/core/types'

/** A stored run. */
export type Run = Pick<
  typeof run.$inferSelect,
  | 'id'
  | 'userId'
  | 'seed'
  | 'dailyDate'
  | 'rulesVersion'
  | 'status'
  | 'result'
  | 'startedAt'
>

export type NewRun = Pick<
  typeof run.$inferInsert,
  'userId' | 'mode' | 'seed' | 'dailyDate' | 'rulesVersion' | 'startedAt'
>

export type OpenRun = Pick<Run, 'id' | 'startedAt'>

/** What the server worked out by replaying a log. */
export interface CheckedLog {
  result: RunResult
  achievements: string[]
}
