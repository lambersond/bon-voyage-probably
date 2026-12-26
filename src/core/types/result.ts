export type DeathCause =
  | 'dehydration'
  | 'norovirus'
  | 'foodPoisoning'
  | 'overboard'
  | 'murderedByCrew'
  | 'rogueWave'
  | 'iceberg'
  | 'injury'
  | 'satisfied'

export type Outcome = 'survived' | 'died' | 'abandoned'

export interface RunResult {
  outcome: Outcome
  cause?: DeathCause
  score: number
  breakdown: { label: string; points: number }[]
  goalsDone: number
  epitaph: string
}

export interface AchievementDef {
  id: string
  name: string
  description: string
  secret: boolean
}
