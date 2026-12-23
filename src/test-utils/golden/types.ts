/** A finished voyage and what it led to under one version of the rules. */
export interface GoldenLog {
  seed: string
  log: string
  outcome: string
  score: number
  /** Of the whole way there, so a change that leaves the score shows too. */
  hash: string
}

export interface GoldenFile {
  rulesVersion: number
  logs: GoldenLog[]
}
