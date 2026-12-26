import { pickUpGerms, stat } from '../body'
import { CREW_ONLY, SHIP_SPEAKERS } from '../constants'
import {
  carries,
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
import { countdown } from './urgent'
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
  needs(c)
  if (s.result) return
  if (kind && CREW_ONLY.has(kind)) trespass(c)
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

function trespass(c: Ctx) {
  if (carries(c, 'sticker') || has(c, 'dark')) return
  if (!flag(c, 'warnedCrew')) {
    setFlag(c, 'warnedCrew')
    toast(c, 'CREW ONLY. Every minute here gets you noticed.')
  }
  stat(c, 'suspicion', 1)
}

/** Shared rooms are as germy as the ship. */
const mingle = (c: Ctx) => pickUpGerms(c, Math.floor((c.s.outbreak + 3) / 2))

function lights(c: Ctx) {
  if (has(c, 'dark') && c.s.clock >= c.y.darkUntil) {
    setCondition(c, 'dark', false)
    part(c, 'glowStick')
    toast(c, 'The lights are back. Everyone looks away.')
  }
}

function announce(c: Ctx) {
  const { clock } = c.s
  if (clock === SUN.from) {
    toast(c, 'The sun is out. The open deck will dry you out.')
  }
  if (clock === BEDTIME) toast(c, 'You may go to bed now, and end the day.')
  if (clock === timeAt(22)) {
    later(c, {
      text: {
        speaker: SHIP_SPEAKERS,
        pages: [
          'It is 10 PM. Cabins lock at midnight. Please be in yours.',
          c.s.stats.suspicion >= 50
            ? 'Guests with a file who are found outside will be tidied up.'
            : 'Guests found outside are left where they are, and billed.',
          ...(zombiesOf(c.s.ship).length > 0
            ? [
                'Final bills go under every door at midnight. After that we expect no satisfied guests.',
              ]
            : []),
        ],
      },
    })
  }
  if (clock === timeAt(23, 15))
    warn(c, '45 minutes to midnight. Get to your cabin.')
}
