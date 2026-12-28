import type { Remedy, RoomKind } from './types'

/**
 * Raise this whenever a change could alter the result of an existing action
 * log, and run `npm run golden`. A test replays recorded voyages and fails on
 * most such changes, but nothing notices all of them.
 */
export const RULES_VERSION = 6

/** Steps that take one minute, unless the player picks another pace. */
export const STANDARD_PACE = 2

/** The paces to pick from. More steps a minute make an easier day. */
export const PACES: readonly number[] = [1, 2, 3, 4]

/** Water, 0-100: below these, something changes. */
export const WATER = {
  /** Health no longer comes back by itself. */
  heals: 50,
  /** The player is told to drink. */
  low: 30,
  /** Health goes down. */
  harms: 15,
} as const

/** Health, 0-100, at which the player is told to do something about it. */
export const LOW_HEALTH = 25

/** Minutes until one point of health comes back by itself. */
export const MINUTES_TO_HEAL = { awake: 15, resting: 5 } as const

/** Minutes for which washed hands keep most germs off. */
export const CLEAN_MINUTES = 90

/** How long each illness lasts, in minutes. */
export const ILL_MINUTES = { norovirus: 360, foodPoisoning: 90 } as const

/** Minutes in which norovirus takes one point of health. */
export const NOROVIRUS_HURTS = 5

/** What does the player good. The rules, the hints and the help agree on it. */
export const REMEDIES = {
  fountain: { minutes: 2, water: 35 },
  tap: { minutes: 3, water: 25 },
  barWater: { minutes: 2, water: 40, cost: 4 },
  bread: { minutes: 10, health: 7, water: -3 },
  melon: { minutes: 10, health: 5, water: 12 },
  meal: { minutes: 15, health: 14, water: 10 },
  nap: { minutes: 60, health: 15 },
  bandage: { minutes: 20, health: 30, cost: 30 },
  treatment: { minutes: 20, health: 10, water: 30, cost: 60 },
} as const satisfies Record<string, Remedy>

/** The medic only patches up people with less health than this. */
export const BANDAGE_BELOW = 70

/** Guests may go this far down. Everything below is the restricted area. */
export const LAST_GUEST_DECK = 10

/** Sailors do not number any deck like this. */
export const NO_SUCH_DECK = 13

/**
 * On the first deck of the restricted area, suspicion grows by one in so many
 * minutes. It takes half as long on every deck further down.
 */
export const NOTICED_EVERY = 4

/** Rooms of the crew on the decks for guests. Hardly any are off limits. */
export const CREW_ROOMS: ReadonlySet<RoomKind> = new Set(['crew', 'bridge'])

/** Made up, like everyone who works for it. */
export const COMPANY = 'Small Print Cruises'

/** Speakers who are nobody on the map. The talk box draws each of them. */
export const SHIP_SPEAKERS = 'Loudspeaker'
export const GUEST_RELATIONS = 'Guest Relations'
export const TWO_OF_THE_CREW = 'Two of the crew'
export const NOTICE_BOARD = 'Bulletin board'
export const TOWEL_ANIMAL = 'A towel animal'
