import type { RoomKind, SpriteKind } from '../types'
import type { Role } from './types'

/** People every ship has. */
export const LEADS: readonly Role[] = [
  {
    id: 'captain',
    sprite: 'captain',
    staff: true,
    rooms: ['bridge'],
    names: ['Captain Halvard Brill', 'Captain Otto Marsh', 'Captain Lund'],
  },
  {
    id: 'cook',
    sprite: 'cook',
    staff: true,
    rooms: ['buffet'],
    names: ['Chef Barnaby', 'Chef Ignatius', 'Chef Rusk'],
  },
  {
    id: 'bartender',
    sprite: 'bartender',
    staff: true,
    rooms: ['bar'],
    names: ['Dex the bartender', 'Marlo the bartender', 'Fern the bartender'],
  },
  {
    id: 'doctor',
    sprite: 'doctor',
    staff: true,
    rooms: ['medical'],
    names: ['Dr. Ambrose Pill', 'Dr. Tansy Cole', 'Dr. Mortimer Good'],
  },
  {
    id: 'muster',
    sprite: 'officer',
    staff: true,
    rooms: ['muster'],
    names: ['Officer Quill', 'Officer Bramble', 'Officer Stokes'],
  },
  {
    id: 'band',
    sprite: 'musician',
    staff: true,
    rooms: ['theatre'],
    names: ['Lionel, first trumpet', 'Cressida, first trumpet'],
  },
  {
    id: 'clerk',
    sprite: 'clerk',
    staff: true,
    rooms: ['shop'],
    names: ['Merrill at the till', 'Bunty at the till', 'Osric at the till'],
  },
  {
    id: 'security',
    sprite: 'officer',
    staff: true,
    rooms: ['crew'],
    names: ['Mr. Finch, Guest Relations', 'Ms. Vane, Guest Relations'],
  },
  {
    id: 'steward',
    sprite: 'steward',
    staff: true,
    rooms: ['corridor', 'muster', 'pool'],
    names: ['Percy the steward', 'Odile the steward', 'Hollis the steward'],
  },
  {
    id: 'mate',
    sprite: 'cabinMate',
    staff: false,
    rooms: ['playerCabin'],
    names: ['Your cousin Neville', 'Your friend Dot', 'Your boss, Glenn'],
  },
  {
    id: 'chairman',
    sprite: 'passengerC',
    staff: false,
    rooms: ['outerDeck'],
    names: ['Mr. Oswin Pell', 'Mr. Thaddeus Crisp'],
  },
  {
    id: 'rival',
    sprite: 'passengerB',
    staff: false,
    rooms: ['pool'],
    names: ['Brian, towel enthusiast', 'Clive, towel enthusiast'],
  },
]

/** Passenger characters. Their lines live in lines.ts under the same id. */
export const EXTRAS: readonly Role[] = [
  extra('widow', 'passengerA', ['bar', 'theatre'], 'Mrs. Pomfret-Hale'),
  extra('expert', 'passengerD', ['outerDeck', 'pool'], 'Doug, 41st cruise'),
  extra('honeymoon', 'passengerB', ['cabin', 'corridor'], 'Newlywed Todd'),
  extra('influencer', 'passengerA', ['pool', 'outerDeck'], 'Zaylee, 900 fans'),
  extra('lawyer', 'passengerD', ['bar', 'buffet'], 'Ms. Strake, attorney'),
  extra('buffeteer', 'passengerC', ['buffet'], 'Big Ron, plate six'),
  extra('birder', 'passengerC', ['outerDeck'], 'Mr. Wick, birder'),
  extra('conspiracist', 'passengerD', ['cabin', 'muster'], 'Lyle, not Lyle'),
  extra('quizzer', 'passengerB', ['bar', 'theatre'], 'Quizmaster John'),
  extra('lost', 'passengerA', ['corridor', 'muster'], 'Trudy, out for a towel'),
]

function extra(
  id: string,
  sprite: SpriteKind,
  rooms: RoomKind[],
  name: string,
): Role {
  return { id, sprite, staff: false, rooms, names: [name] }
}
