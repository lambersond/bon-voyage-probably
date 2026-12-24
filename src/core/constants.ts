/**
 * Raise this whenever a change could alter the result of an existing action
 * log, and run `npm run golden`. A test replays recorded voyages and fails on
 * most such changes, but nothing notices all of them.
 */
export const RULES_VERSION = 1

/** Made up, like everyone who works for it. */
export const COMPANY = 'Small Print Cruises'

/** Speakers who are nobody on the map. The talk box draws each of them. */
export const SHIP_SPEAKERS = 'Ship speakers'
export const GUEST_RELATIONS = 'Guest Relations'
export const TWO_OF_THE_CREW = 'Two of the crew'
export const NOTICE_BOARD = 'Notice board'
export const TOWEL_ANIMAL = 'A towel animal'
