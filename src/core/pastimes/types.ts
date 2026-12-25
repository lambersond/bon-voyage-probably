export interface Pastime {
  /** What the player is doing, e.g. "Swimming". */
  label: string
  /** What to press "use" for, if that puts an end to it, e.g. "Get up". */
  stop?: string
}
