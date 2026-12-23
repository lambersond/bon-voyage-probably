export interface Rng {
  /** Whole number from min to max, both included. */
  int(min: number, max: number): number
  /** True `percent` times in 100. */
  chance(percent: number): boolean
  pick<T>(list: readonly T[]): T
  shuffle<T>(list: readonly T[]): T[]
}
