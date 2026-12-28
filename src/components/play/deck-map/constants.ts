import { PALETTE } from '@/game/atlas'
import type { Room, RoomKind, TileKind } from '@/core'

/** Canvas pixels per tile. */
export const PX = 10

/** Floor colors by room, on the plan and in its legend. */
export const FLOORS: Record<RoomKind, string> = {
  playerCabin: PALETTE.Y,
  cabin: PALETTE.c,
  corridor: PALETTE.W,
  buffet: PALETTE.O,
  bar: PALETTE.M,
  pool: PALETTE.p,
  medical: PALETTE.l,
  muster: PALETTE.P,
  theatre: PALETTE.V,
  shop: PALETTE.T,
  restroom: PALETTE.a,
  bridge: PALETTE.b,
  crew: PALETTE.g,
  outerDeck: PALETTE.p,
  bunks: PALETTE.o,
  mess: PALETTE.O,
  laundry: PALETTE.i,
  stores: PALETTE.p,
  engine: PALETTE.e,
  boilers: PALETTE.w,
  control: PALETTE.s,
  workshop: PALETTE.B,
}

/** The floor of a room that the player has not seen, and a door that is shut. */
export const UNKNOWN = PALETTE.G
export const LOCKED = PALETTE.R

/** The steps, on black. */
export const STAIRS = PALETTE.W

/** Has a dark edge, because the medical center is just as green. */
export const ZOMBIE = PALETTE.l

/** Tiles that look the same in every room. */
export const TILES: Partial<Record<TileKind, string>> = {
  sea: PALETTE.D,
  hull: PALETTE.W,
  railing: PALETTE.W,
  deck: PALETTE.p,
  pool: PALETTE.t,
  wall: PALETTE.K,
  door: PALETTE.W,
  crewDoor: PALETTE.W,
}

/** What a room is for, in player words. */
const PURPOSE: Partial<Record<RoomKind, string>> = {
  playerCabin: 'Home. Be here by midnight',
  buffet: 'Buffet',
  bar: 'Bar',
  pool: 'Pool',
  medical: 'Doctor',
  muster: 'Muster station',
  theatre: 'Theater',
  shop: 'Gift shop',
  restroom: 'Restrooms and soap',
  bridge: 'Captain',
  crew: 'Guest Relations',
  bunks: 'Where the crew sleeps',
  mess: 'Where the crew eats',
  laundry: 'Laundry',
  stores: 'Storage',
  engine: 'Engines',
  boilers: 'Boilers and pumps',
  control: 'Engine controls',
  workshop: 'Workshop',
}

export const purposeOf = ({ kind, isOffLimits }: Room) =>
  isOffLimits ? 'Keep out' : PURPOSE[kind]

/** Rooms that get a number, in the order of the legend. */
export const LISTED: RoomKind[] = [
  'playerCabin',
  'muster',
  'buffet',
  'bar',
  'pool',
  'theatre',
  'shop',
  'restroom',
  'medical',
  'bridge',
  'crew',
  'mess',
  'laundry',
  'engine',
  'boilers',
  'control',
  'workshop',
  'stores',
  'bunks',
]
