import type { Img } from '../img'

/** Something on the head: hair, a cap or a towel. */
export type Top = (img: Img, x: number, y: number) => void

/** Somebody in the picture who has no complaints. */
export interface Guest {
  x: number
  y: number
  top: Top
  /** Which side the thumb is on: -1 for left. */
  side: -1 | 1
  /** Where some of the lunch is still between the teeth. */
  lunch: number
}
