import { stat } from '../body'
import { SHIP_SPEAKERS } from '../constants'
import { FURY } from '../content'
import {
  award,
  carries,
  flag,
  later,
  say,
  setFlag,
  take,
  withoutTitle,
  type Ctx,
} from '../context'
import { countPeople, finishGoal, openBills } from '../goals'
import { minute, pass, stride } from '../minute'
import { isCalm, zombiesOf } from '../undead'
import { bite } from './bite'
import { FEES } from './constants'
import { changePlaces, follow, shuffle } from './shuffle'
import type { Npc } from '../types'

/** Everybody's final bill, a few hours early. The paper is paid for first. */
export function printBills(c: Ctx) {
  stat(c, 'money', -FEES.printing)
  pass(c, 2)
  if (c.s.result) return
  take(c, 'bills')
  openBills(c)
}

/** What the player does with a zombie in front of them. */
export function meet(c: Ctx, npc: Npc) {
  if (carries(c, 'bills')) handOver(c, npc)
  else squeezePast(c, npc)
}

/** It takes a minute. The others do not wait for that. */
function handOver(c: Ctx, npc: Npc) {
  minute(c)
  if (c.s.result) return
  setFlag(c, 'billed', flag(c, 'billed') + 1)
  stat(c, 'suspicion', 2)
  wakeUp(c, npc, FURY[npc.id]!)
  spoilTheMood(c)
}

/** Somebody is well again, and says so. Or this is said of them. */
export function wakeUp(c: Ctx, { id, name }: Npc, text: string) {
  const { ship } = c.s
  const npcs = ship.npcs.map((npc): Npc =>
    npc.id === id ? { ...npc, undead: 'cured' } : npc,
  )
  c.s.ship = { ...ship, npcs }
  c.ev.push({ t: 'spoke', npcId: id })
  countPeople(c, id)
  shuffle(c, id)
  say(c, name, text)
}

/** Once everybody is well, the ship says so. */
export function spoilTheMood(c: Ctx) {
  if (c.s.result || zombiesOf(c.s.ship).length > 0) return
  finishGoal(c, 'bills')
  setFlag(c, 'spoiled')
  award(c, 'killjoy')
  later(c, {
    text: {
      speaker: SHIP_SPEAKERS,
      pages: [
        'Guest satisfaction is back to its usual level. We would like to thank nobody.',
        'There is a line for complaints again. It goes around the ship and joins itself.',
      ],
    },
  })
}

/** Under both arms, but not past the teeth. */
function squeezePast(c: Ctx, npc: Npc) {
  changePlaces(c, npc)
  if (!isCalm(c.s)) bite(c, withoutTitle(npc.name))
  if (c.s.result) return
  stride(c)
  follow(c, npc.id)
}
