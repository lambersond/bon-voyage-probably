import type { RoomKind, TileKind } from '../types'
import type { Need } from './types'

export const SHIP_NAMES = [
  'MV Reasonable Doubt',
  'MV Second Opinion',
  'MV Mostly Afloat',
  'MV Fine Print',
  'MV Gentle Lawsuit',
  'MV Contented Goose',
  'MV Lowered Expectations',
  'MV Provisional Splendor',
  'MV Partial Refund',
  'MV Damp Majesty',
]

/** Crew areas and the cabins of other people. Where they work stays open. */
export const PRIVATE: ReadonlySet<RoomKind> = new Set<RoomKind>([
  'cabin',
  'crew',
  'bridge',
  'bunks',
  'stores',
  'control',
])

/** Rooms every ship has, hardest to place first. */
export const NEEDS: readonly Need[] = [
  { kind: 'theatre', area: 28, side: 4 },
  { kind: 'buffet', area: 27, side: 4 },
  { kind: 'bar', area: 18, side: 4 },
  { kind: 'muster', area: 18, side: 4 },
  { kind: 'medical', area: 15, side: 4 },
  { kind: 'crew', area: 15, side: 4 },
  { kind: 'playerCabin', area: 14, side: 4 },
  { kind: 'shop', area: 12, side: 4 },
  { kind: 'cabin', area: 9, side: 3 },
  { kind: 'cabin', area: 9, side: 3 },
  { kind: 'cabin', area: 9, side: 3 },
  { kind: 'restroom', area: 9, side: 3 },
]

export const ROOM_NAMES: Partial<Record<RoomKind, readonly string[]>> = {
  buffet: ['The Bottomless Trough', 'Second Helpings', 'The Sneeze Guard'],
  bar: ['The Tilted Glass', 'Bar None Of The Above', 'The Listing Lounge'],
  pool: ['The Lido', 'The Splash Liability', 'The Warm Pool'],
  medical: ['The Medical Center', 'The Sick Bay', 'The Wellness Desk'],
  muster: ['Muster Station A', 'Muster Station B', 'Muster Station Q'],
  theatre: ['The Grand-ish Theatre', 'The Velvet Rope', 'Encore Hall'],
  shop: ['Duty and Fees', 'The Regrettable Mug', 'Last Chance Souvenirs'],
  restroom: ['The Restroom', 'The Head', 'The Comfort Station'],
  bridge: ['The Bridge'],
  crew: ['Guest Relations', 'Complaints'],
  mess: ['The Crew Mess', 'The Other Buffet', 'The Mess, Officially'],
  laundry: ['The Laundry', 'The Main Laundry', 'Laundry Services'],
  stores: [
    'Dry Storage',
    'Cold Storage',
    'Linen Storage',
    'The Luggage Hold',
    'Spare Towels',
    'Paint and Rope',
    'Lost and Kept',
  ],
  engine: ['The Engine Room', 'Main Engines'],
  boilers: ['The Boiler Room', 'Pumps and Boilers'],
  control: ['Engine Control', 'The Control Room'],
  workshop: ['The Workshop', 'Parts and Repairs'],
}

/** Every deck has a restroom. One of these is never meant by a hint. */
export const RESTROOMS_BELOW: Record<number, string> = {
  10: 'The Quiet Restroom',
  11: 'The Crew Restroom',
  12: 'The Far Restroom',
  14: 'The Deep End',
}

export const FLOORS: Partial<Record<RoomKind, TileKind>> = {
  cabin: 'carpet',
  playerCabin: 'carpet',
  corridor: 'carpet',
  theatre: 'carpet',
  buffet: 'tileFloor',
  medical: 'tileFloor',
  restroom: 'tileFloor',
  bridge: 'crewFloor',
  crew: 'crewFloor',
  mess: 'tileFloor',
  laundry: 'tileFloor',
  stores: 'crewFloor',
  engine: 'crewFloor',
  boilers: 'crewFloor',
  control: 'crewFloor',
  workshop: 'crewFloor',
}
