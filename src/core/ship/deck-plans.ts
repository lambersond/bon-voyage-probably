import { PEOPLE_BELOW } from './roles'
import type { Ship } from '../types'
import type { DeckPlan, DeckRow } from './types'

/** The deck with the pool, and everything else that is on the brochure. */
export const MAIN_DECK = 9

/** Decks below the main one, from the top down. */
const ROWS: readonly DeckRow[] = [
  {
    number: 10,
    name: 'Guest Cabins',
    floor: 'carpet',
    needs: [
      { kind: 'cabin', area: 12, side: 4 },
      { kind: 'cabin', area: 9, side: 3 },
      { kind: 'cabin', area: 9, side: 3 },
      { kind: 'cabin', area: 9, side: 3 },
      { kind: 'restroom', area: 9, side: 3 },
    ],
    fill: ['cabin'],
    people: PEOPLE_BELOW[10]!,
  },
  {
    number: 11,
    name: 'Crew Quarters',
    floor: 'crewFloor',
    needs: [
      { kind: 'mess', area: 24, side: 5 },
      { kind: 'bunks', area: 12, side: 4 },
      { kind: 'bunks', area: 12, side: 4 },
      { kind: 'bunks', area: 12, side: 4 },
      { kind: 'restroom', area: 9, side: 3 },
    ],
    fill: ['bunks'],
    people: PEOPLE_BELOW[11]!,
  },
  {
    number: 12,
    name: 'Service Deck',
    floor: 'crewFloor',
    needs: [
      { kind: 'stores', area: 20, side: 5 },
      { kind: 'stores', area: 15, side: 4 },
      { kind: 'stores', area: 12, side: 4 },
      { kind: 'workshop', area: 16, side: 4 },
      { kind: 'restroom', area: 9, side: 3 },
    ],
    fill: ['stores'],
    people: PEOPLE_BELOW[12]!,
  },
  {
    number: 14,
    name: 'Engine Deck',
    floor: 'crewFloor',
    needs: [
      { kind: 'engine', area: 36, side: 9 },
      { kind: 'laundry', area: 28, side: 6 },
      { kind: 'boilers', area: 20, side: 5 },
      { kind: 'control', area: 12, side: 4 },
      { kind: 'restroom', area: 9, side: 3 },
    ],
    fill: ['stores'],
    people: PEOPLE_BELOW[14]!,
  },
]

/** Which way a deck points. There is more sea around the pointed end. */
export function isBowRight({ tiles, width }: Ship): boolean {
  const seaAt = (isIt: (x: number) => boolean) =>
    tiles.filter((tile, i) => tile === 'sea' && isIt(i % width)).length
  return seaAt(x => x >= width / 2) > seaAt(x => x < width / 2)
}

/** What lies below the main deck. All decks point the same way. */
export function plansBelow(main: Ship): DeckPlan[] {
  const bowRight = isBowRight(main)
  return ROWS.map(row => ({ ...row, bowRight }))
}
