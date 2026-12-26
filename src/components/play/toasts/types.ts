export interface Toast {
  id: number
  text: string
  /** A new badge, which gets a color of its own. */
  isPrize?: boolean
  /** Only true right now. */
  isUrgent?: boolean
}
