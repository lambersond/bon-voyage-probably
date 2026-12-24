import { newSession } from './sessions'
import { utcDate } from '@/utils/utc-date'
import type { RunResult } from '@/core'
import type { UnsentVoyage } from '@/game/voyage'

export const makeResult = (changes: Partial<RunResult> = {}): RunResult => ({
  outcome: 'survived',
  score: 1234,
  breakdown: [
    { label: 'Got home', points: 1000 },
    { label: 'Money left', points: 234 },
  ],
  goalsDone: 2,
  epitaph: 'The ship is sorry you noticed.',
  ...changes,
})

export const makeUnsent = (
  changes: Partial<UnsentVoyage> = {},
): UnsentVoyage => ({
  ...newSession('deck', 'run-1').toSaved(),
  date: utcDate(),
  id: 'voyage-1',
  ship: 'MV Test',
  result: makeResult(),
  ...changes,
})
