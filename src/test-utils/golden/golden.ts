import { createHash } from 'node:crypto'
import { createGame, decodeActions, replay, step } from '@/core'
import type { GoldenLog } from './types'

/** Words for the player. New ones do not change how a voyage goes. */
const WORDS = new Set(['epitaph', 'hint', 'label', 'name'])

const withoutWords = (facts: object) =>
  JSON.stringify(facts, (key, value: unknown) =>
    WORDS.has(key) ? undefined : value,
  )

export function goldenLog(seed: string, log: string): GoldenLog {
  const { ok, error, state, result } = replay(seed, log)
  if (!ok || !state || !result) {
    throw new Error(`${seed}: ${error ?? 'not finished'}`)
  }
  const hash = createHash('sha256').update(withoutWords(state))
  // The end hides much of the way there. Whoever dies has no health left.
  let now = createGame(seed)
  for (const action of decodeActions(log) ?? []) {
    now = step(now, action).state
    const { clock, stats, outbreak, conditions } = now
    hash.update(withoutWords({ clock, stats, outbreak, conditions }))
  }
  const { outcome, score } = result
  return { seed, log, outcome, score, hash: hash.digest('hex').slice(0, 16) }
}
