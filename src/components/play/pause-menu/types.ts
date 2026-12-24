/** How the player likes to walk, and ways to change that. */
export interface Walking {
  brisk: boolean
  changeBrisk: (brisk: boolean) => void
  /** Steps that take one minute. */
  pace: number
  changePace: (pace: number) => void
}
