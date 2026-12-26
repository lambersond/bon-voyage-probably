import { Player } from '../player'
import { fits, isPlain, textProblems } from '../text-problems'
import { createGame, type RunResult } from '@/core'
import type { Tally } from './types'

/** What a remark may have, or it covers too much of a phone. */
const LONGEST = 100

function resultProblems(result: RunResult): string[] {
  const total = result.breakdown.reduce((sum, line) => sum + line.points, 0)
  const problems: string[] = []
  if (result.score !== Math.max(0, total)) problems.push('score is not the sum')
  if (!isPlain(result.epitaph)) problems.push(result.epitaph)
  return problems
}

/** Plays days on the seeds many-0, many-1 and so on, and counts. */
export function playMany(
  runs: number,
  play: (p: Player, i: number) => void,
): Tally {
  const scores: number[] = []
  const problems = new Set<string>()
  const incidents: Record<string, number> = {}
  let [survived, home, allGoals] = [0, 0, 0]
  for (let i = 0; i < runs; i++) {
    const p = new Player(createGame(`many-${i}`))
    p.onStep = (_, __, after) => {
      for (const problem of textProblems(after)) problems.add(problem)
    }
    play(p, i)
    const { result, goals } = p.state
    if (!result) throw new Error(`many-${i} did not end`)
    for (const problem of resultProblems(result)) problems.add(problem)
    if (result.outcome === 'survived') survived++
    const remarks = p.events.flatMap(e => (e.t === 'toast' ? e.text : []))
    for (const text of remarks) if (!fits(text, LONGEST)) problems.add(text)
    if (p.earned('survivor')) home++
    if (result.goalsDone === goals.length) allGoals++
    scores.push(result.score)
    const seen = p.events.flatMap(e => (e.t === 'incident' ? [e.id] : []))
    for (const id of new Set(seen)) incidents[id] = (incidents[id] ?? 0) + 1
  }
  return {
    runs,
    survived,
    home,
    medianScore: scores.toSorted((a, b) => a - b)[runs >> 1]!,
    allGoals,
    incidents,
    problems: [...problems],
  }
}
