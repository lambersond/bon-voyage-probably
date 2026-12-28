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
    names: [
      'Merrill at the register',
      'Bunty at the register',
      'Osric at the register',
    ],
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
  extra(
    'influencer',
    'passengerA',
    ['pool', 'outerDeck'],
    'Zaylee, 900 followers',
  ),
  extra('lawyer', 'passengerD', ['bar', 'buffet'], 'Ms. Strake, attorney'),
  extra('buffeteer', 'passengerC', ['buffet'], 'Big Ron, plate six'),
  extra('birder', 'passengerC', ['outerDeck'], 'Mr. Wick, birder'),
  extra('conspiracist', 'passengerD', ['cabin', 'muster'], 'Lyle, not Lyle'),
  extra('quizzer', 'passengerB', ['bar', 'theatre'], 'Quizmaster John'),
  extra('lost', 'passengerA', ['corridor', 'muster'], 'Trudy, out for a towel'),
]

/** Who is to be found below the main deck, by the number of the deck. */
export const PEOPLE_BELOW: Record<number, readonly Role[]> = {
  10: [
    {
      id: 'porter',
      sprite: 'steward',
      staff: true,
      rooms: ['corridor'],
      names: ['Alfie the porter', 'Agnes the porter', 'Cuthbert the porter'],
    },
    extra(
      'sleeper',
      'passengerB',
      ['corridor', 'cabin'],
      'Hattie, light sleeper',
    ),
    extra(
      'window',
      'passengerD',
      ['cabin', 'corridor'],
      'Mr. Voss, ocean view',
    ),
  ],
  11: [
    {
      id: 'messcook',
      sprite: 'cook',
      staff: true,
      rooms: ['mess'],
      names: ['Marge, crew cook', 'Jonty, crew cook', 'Hilda, crew cook'],
    },
    {
      id: 'deckhand',
      sprite: 'deckhand',
      staff: true,
      rooms: ['corridor', 'mess'],
      names: ['Bo, off duty', 'Skip, off duty', 'Rae, off duty'],
    },
    {
      id: 'escort',
      sprite: 'deckhand',
      staff: true,
      rooms: ['mess'],
      names: [
        'Gus, the smiling one',
        'Abner, the smiling one',
        'Moss, the smiling one',
      ],
    },
  ],
  12: [
    {
      id: 'mechanic',
      sprite: 'mechanic',
      staff: true,
      rooms: ['workshop'],
      names: ['Kit the mechanic', 'Juno the mechanic', 'Barney the mechanic'],
    },
    {
      id: 'storekeeper',
      sprite: 'deckhand',
      staff: true,
      rooms: ['corridor'],
      names: ['Gideon, inventory', 'Prue, inventory', 'Mr. Ledger, inventory'],
    },
    extra('stowaway', 'passengerC', ['stores', 'corridor'], 'Gil, not here'),
  ],
  14: [
    {
      id: 'engineer',
      sprite: 'engineer',
      staff: true,
      rooms: ['engine'],
      names: ['Chief Thrupp', 'Chief Ogilvie', 'Chief Bracket'],
    },
    {
      id: 'launderer',
      sprite: 'launderer',
      staff: true,
      rooms: ['laundry'],
      names: [
        'Opal from the laundry',
        'Rufus from the laundry',
        'Posy from the laundry',
      ],
    },
    {
      id: 'stoker',
      sprite: 'mechanic',
      staff: true,
      rooms: ['boilers'],
      names: ['Old Wallace, boilers', 'Old Nell, boilers'],
    },
    {
      ...extra('judy', 'passengerA', ['laundry'], 'Judy, looking for Trudy'),
      follows: 'lost',
    },
  ],
}

function extra(
  id: string,
  sprite: SpriteKind,
  rooms: RoomKind[],
  name: string,
): Role {
  return { id, sprite, staff: false, rooms, names: [name] }
}
