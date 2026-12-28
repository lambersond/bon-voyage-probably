import { pickUpGerms } from '../body'
import { SHIP_SPEAKERS } from '../constants'
import {
  flag,
  has,
  hereKind,
  later,
  part,
  setCondition,
  setFlag,
  toast,
  warn,
  type Ctx,
} from '../context'
import { endDay } from '../endings'
import { expireGoals } from '../goals'
import { unwind } from '../pastimes'
import { BEDTIME, MIDNIGHT, SUN, timeAt } from '../time'
import { zombiesOf } from '../undead'
import { illness } from './illness'
import { needs } from './needs'
import { spread } from './outbreak'
import { trespass, watchAt } from './trespass'
import { countdown } from './urgent'
import { minutesByStairs } from './way-finding'
import type { RoomKind } from '../types'

/** Rooms where people leave their germs behind. */
const SHARED: ReadonlySet<RoomKind> = new Set<RoomKind>([
  'buffet',
  'bar',
  'theatre',
  'shop',
  'corridor',
  'muster',
  'restroom',
  'medical',
])

/** Suspicion fades this far by itself. The crew never quite forgets. */
const SMALL_TALK = 8

/** Everything that happens in one minute, wherever the player is. */
export function minute(c: Ctx) {
  const { s } = c
  if (s.result) return
  s.clock++
  const kind = hereKind(c)
  const { every } = watchAt(s, s.player)
  needs(c)
  if (s.result) return
  if (every > 0) trespass(c, every)
  else if (s.clock % 30 === 0 && s.stats.suspicion > SMALL_TALK) {
    s.stats.suspicion--
  }
  if (kind && SHARED.has(kind)) mingle(c)
  if (s.clock % 60 === 0) spread(c)
  illness(c)
  if (s.result) return
  lights(c)
  countdown(c)
  if (s.result) return
  unwind(c)
  expireGoals(c)
  announce(c)
  if (s.clock >= MIDNIGHT) endDay(c)
}

export function pass(c: Ctx, minutes: number) {
  for (let i = 0; i < minutes && !c.s.result; i++) minute(c)
}

/** Time in which nobody minds the player, wherever that is. */
export function passUnseen(c: Ctx, minutes: number) {
  setFlag(c, 'unseen')
  pass(c, minutes)
  setFlag(c, 'unseen', 0)
}

/** Shared rooms are as germy as the ship. */
const mingle = (c: Ctx) => pickUpGerms(c, Math.floor((c.s.outbreak + 3) / 2))

function lights(c: Ctx) {
  if (has(c, 'dark') && c.s.clock >= c.y.darkUntil) {
    setCondition(c, 'dark', false)
    part(c, 'glowStick')
    toast(
      c,
      'The lights are back on. Several people quickly put something back.',
    )
  }
}

function announce(c: Ctx) {
  const { clock } = c.s
  if (clock === SUN.from) {
    toast(
      c,
      'The sun is out. On the open deck, you now get thirsty twice as fast.',
    )
  }
  if (clock === BEDTIME) toast(c, 'You can go to bed now and end the day.')
  if (clock === timeAt(22)) {
    later(c, {
      text: {
        speaker: SHIP_SPEAKERS,
        pages: [
          "It's 10 PM. Cabins lock at midnight. Please be in yours.",
          c.s.stats.suspicion >= 50
            ? 'Suspicious guests who are out after midnight will be taken care of. We know who you are.'
            : 'Guests found outside their cabins are left where they are, and billed. Suspicious guests are taken care of.',
          ...(zombiesOf(c.s.ship).length > 0
            ? [
                "Final bills go under every door at midnight. After that, we don't expect any satisfied guests.",
              ]
            : []),
        ],
      },
    })
  }
  if (clock > BEDTIME && clock % 15 === 0) callHome(c)
}

/** The last call for bed comes this long before midnight, or even sooner. */
const LAST_CALL = 45
/** What is left at least for whoever starts to walk at the last call. */
const SPARE = 15

/** Sends the player home while there is time for the walk. */
function callHome(c: Ctx) {
  if (flag(c, 'calledHome')) return
  const left = MIDNIGHT - c.s.clock
  const walk = minutesByStairs(c, c.s.ship.spawn)
  // The next chance to say so is in a quarter of an hour.
  if (left > LAST_CALL && left - 15 >= walk + SPARE) return
  setFlag(c, 'calledHome')
  const advice =
    hereKind(c) === 'playerCabin'
      ? 'Stay in your cabin.'
      : `The walk to your cabin takes ${walk}.`
  warn(c, `${left} minutes to midnight. ${advice}`)
}
