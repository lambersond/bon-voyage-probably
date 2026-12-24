/** What came of many days played the same way. */
export interface Tally {
  runs: number
  survived: number
  /** Survivors who were in their own cabin. */
  home: number
  medianScore: number
  /** Days with every goal finished. */
  allGoals: number
  /** Days in which each incident happened. */
  incidents: Record<string, number>
  /** Texts that do not fit and results that do not add up. */
  problems: string[]
}
