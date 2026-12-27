import { CREW_ROOMS } from '../constants'
import type { RoomKind } from '../types'

/** How many guests are satisfied at once. The others hear it from them. */
export const FIRST = 3

/** None of those starts closer to the player than this, in steps. */
export const HEAD_START = 4

/** They come for a player who is no further away than this, in steps. */
export const NOTICES = 7

/** Steps that the player takes while everybody else takes one. */
export const SLOWER = 2

/** What a bite costs in health, and the minutes until the next one. */
export const BITE = { hurts: 8, calms: 10 } as const

/** Minutes until whoever is bitten likes it here for good. At the least. */
export const FEE_MINUTES = 60

/** For the paper, for asking the medic, and for reading a bill. In dollars. */
export const FEES = { printing: 10, asking: 15, reading: 20 } as const

/** Rooms that a satisfied guest has no use for, or obeys a sign at. */
export const SIGNED: ReadonlySet<RoomKind> = new Set([
  ...CREW_ROOMS,
  'playerCabin',
  'shop',
])
