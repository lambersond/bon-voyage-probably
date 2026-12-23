import type { ReplayResult, RunResult } from '@/core/types'

/** Stands in for src/server/rules.ts. The "log" is the outcome as JSON. */
export const RULES_VERSION = 7
export const MAX_LOG_BYTES = 2000
export const ACHIEVEMENTS = ['first', 'second', 'third'].map(id => ({
  id,
  name: id,
  description: id,
  secret: false,
}))
export const dailySeed = (date: string) => `daily-${date}`

export const replay = jest.fn((_seed: string, log: string): ReplayResult => {
  if (log === 'unfinished') return { ok: true, achievements: [] }
  if (!log.startsWith('{')) return { ok: false, error: 'bad', achievements: [] }
  const { score, achievements = [], outcome = 'survived' } = JSON.parse(log)
  const result: RunResult = {
    outcome,
    cause: outcome === 'died' ? 'dehydration' : undefined,
    score,
    breakdown: [{ label: 'All of it', points: score }],
    goalsDone: 2,
    epitaph: 'Went to the buffet.',
  }
  return { ok: true, result, achievements }
})

export const fakeLog = (
  score: number,
  achievements: string[] = [],
  outcome = 'survived',
) => JSON.stringify({ score, achievements, outcome })
