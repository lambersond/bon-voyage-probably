import type { Dir } from '@/core'

const DEAD_ZONE = 0.12

/** The way a finger points, measured from the middle of the pad (-0.5 to 0.5). */
export const directionAt = (x: number, y: number): Dir | undefined => {
  if (Math.max(Math.abs(x), Math.abs(y)) < DEAD_ZONE) return
  if (Math.abs(x) > Math.abs(y)) return x > 0 ? 'right' : 'left'
  return y > 0 ? 'down' : 'up'
}
