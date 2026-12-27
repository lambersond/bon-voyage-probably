import { BELOW_LINES } from './below-lines'
import { PASSENGER_LINES } from './passenger-lines'
import { STAFF_LINES } from './staff-lines'
import type { Line } from './types'

/** What everyone aboard says, by the id of the person. */
export const LINES: Record<string, readonly Line[]> = {
  ...STAFF_LINES,
  ...PASSENGER_LINES,
  ...BELOW_LINES,
}
