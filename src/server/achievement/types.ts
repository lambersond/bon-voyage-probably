export interface Unlock {
  id: string
  unlockedAt: Date
}

/** Achievements earned together, in one run. */
export interface Unlocks {
  userId: string
  runId: string
  achievementIds: string[]
  unlockedAt: Date
}
