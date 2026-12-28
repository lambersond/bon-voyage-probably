import {
  COMPANY,
  RULES_VERSION,
  SHIP_SPEAKERS,
  STANDARD_PACE,
} from '../constants'
import { drawErrands, drawFavors } from '../favors'
import { drawGoals } from '../goals'
import { drawIncidents, withOutbreak } from '../incidents'
import { hash, makeRng } from '../rng'
import { addLowerDecks, generateMainDeck } from '../ship'
import { DAY_START } from '../time'
import type { Sys } from '../context'
import type { GameState } from '../types'

export function createGame(seed: string): GameState {
  // The favors keep to the deck where the day begins.
  const { favors, ship: main } = drawFavors(seed, generateMainDeck(seed))
  const { errands, ship } = drawErrands(seed, addLowerDecks(main), favors)
  const r = makeRng(`${seed}|day`)
  const sys: Sys = {
    rng: hash(`${seed}|luck`),
    stride: 0,
    thirst: 0,
    hurt: 0,
    heal: 0,
    noticed: 0,
    germs: 0,
    cleanUntil: 0,
    noroAt: 0,
    noroUntil: 0,
    noroDone: false,
    foodAt: 0,
    foodUntil: 0,
    dashAt: 0,
    darkUntil: 0,
    sched: withOutbreak(drawIncidents(r), seed),
    favors,
    errands,
    followUps: [],
    lastIncident: DAY_START - 30,
    seen: [],
    heard: {},
    met: [],
    flags: {},
    queue: [],
    awards: [],
  }
  return {
    rulesVersion: RULES_VERSION,
    seed,
    ship,
    phase: 'dialogue',
    clock: DAY_START,
    pace: STANDARD_PACE,
    player: { ...ship.spawn },
    stats: { health: 90, hydration: 80, suspicion: 10, money: 200 },
    outbreak: r.int(1, 2),
    conditions: [],
    bag: [],
    goals: drawGoals(seed, ship),
    dialogue: {
      speaker: SHIP_SPEAKERS,
      pages: [
        `Good morning. ${COMPANY} welcomes you aboard the ${ship.name}.`,
        "Today is a full day at sea. We made you a to-do list. You won't finish it.",
        'Drink water. Wash your hands. Be back in this cabin by midnight.',
      ],
      page: 0,
      choices: [],
    },
    sys,
  }
}
