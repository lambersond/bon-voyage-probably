import { makeRng } from '../rng'
import { PEOPLE_BELOW } from './roles'
import type { DeckPlan } from './types'

type Row = Omit<DeckPlan, 'bowRight'>

/** The deck with the pool, and everything else that is on the brochure. */
const MAIN_DECK = 9

/** Decks below the main one, from the top down. */
const ROWS: readonly Row[] = [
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

/** The number of the main deck, and what lies below it. */
export function drawPlans(seed: string): { main: number; below: DeckPlan[] } {
  const bowRight = makeRng(`${seed}|decks`).chance(50)
  return { main: MAIN_DECK, below: ROWS.map(row => ({ ...row, bowRight })) }
}
