import { stat, washHands } from '../body'
import { CLEAN_MINUTES, REMEDIES, TOWEL_ANIMAL, WATER } from '../constants'
import {
  award,
  carries,
  flag,
  has,
  narrate,
  open,
  removeProps,
  setFlag,
  take,
  toast,
  type Ctx,
  type SceneChoice,
  type SceneFn,
} from '../context'
import { endDay } from '../endings'
import { isBelow } from '../grid'
import { pass } from '../minute'
import { BEDTIME, formatClock } from '../time'
import { PIN_COUNT, SAFE } from './constants'
import { gains } from './gains'
import { forks, isSafeOpen, tryLock } from './locks'
import { busy, leave, withLeave } from './offers'
import { prose } from './prose'

const { nap, tap } = REMEDIES

function bedHint(c: Ctx) {
  if (c.s.clock < BEDTIME) return `From ${formatClock(BEDTIME)}`
  return busy(c)
    ? 'Not while something is happening to you'
    : 'You have survived. More or less'
}

/** An hour is a long time without a drink. */
const isTooDry = (c: Ctx) => c.s.stats.hydration < WATER.heals

function napHint(c: Ctx) {
  if (isTooDry(c)) return 'Too dry to sleep. Drink first'
  return has(c, 'norovirus')
    ? `${nap.minutes} minutes. The bug leaves an hour sooner`
    : `${gains(nap)}. No sightseeing`
}

/** What there is to say about the soap. */
const soap = (c: Ctx) => {
  const { player, ship } = c.s
  const key = isBelow(ship, player) ? 'sinkBelow' : 'sink'
  return prose(c, key, player.x + player.y)
}

/** What to do about the safe: a lock to practice on, and a fork for it. */
function safe(c: Ctx): SceneChoice[] {
  if (isSafeOpen(c)) return []
  if (carries(c, 'fork')) {
    return [
      {
        label: 'Pick the lock of the safe',
        hint: `${PIN_COUNT} pins, a minute each. It is your own safe. Nobody minds`,
        run: q => tryLock(q, SAFE),
      },
    ]
  }
  if (flag(c, 'ownFork')) return []
  const go = (q: Ctx) => {
    setFlag(q, 'ownFork')
    open(q, 'wardrobe')
  }
  const hint = 'It would fit the keyhole. Somebody has tried before'
  return forks(c, 'Take the bent fork', go, hint)
}

export const cabinScenes: Record<string, SceneFn> = {
  bed: c => ({
    pages: [
      flag(c, 'greeted')
        ? 'Your bed. A towel elephant has turned down the corner.'
        : 'Your bed. The pillow has a chocolate on it, and a bill for it.',
    ],
    choices: [
      {
        label: 'Go to bed and end the day',
        hint: bedHint(c),
        disabled: c.s.clock < BEDTIME || busy(c),
        run: endDay,
      },
      {
        label: 'Take a nap',
        hint: napHint(c),
        disabled: isTooDry(c) || busy(c),
        run: q => {
          stat(q, 'health', nap.health)
          pass(q, nap.minutes)
          if (has(q, 'norovirus')) q.y.noroUntil -= nap.minutes
          narrate(q, 'You sleep. You dream of land. It charges a fee.')
        },
      },
      leave('Not now'),
    ],
  }),

  wardrobe: c => {
    const isWorn = carries(c, 'jacket')
    const jacket: SceneChoice = {
      label: 'Wear the life jacket',
      hint: 'Hot and ugly. It may save your life once',
      run: q => {
        take(q, 'jacket')
        pass(q, 3)
        toast(q, 'You look ridiculous. You float, though.')
      },
    }
    return {
      pages: [
        isWorn
          ? 'Your wardrobe. There is a gap where the life jacket was.'
          : 'Your wardrobe. One life jacket, orange, folded with real fear.',
        isSafeOpen(c)
          ? 'The safe is open. The card with the code for it is still in there.'
          : 'There is a safe, too. It is locked. The code is on a card. The card is in the safe.',
      ],
      choices: withLeave(
        [...(isWorn ? [] : [jacket]), ...safe(c)],
        isWorn ? 'Close the wardrobe' : 'Too orange',
      ),
    }
  },

  sink: c => ({
    pages: [soap(c)],
    choices: [
      {
        label: 'Wash your hands',
        hint: `2 minutes. Keeps most germs off for ${CLEAN_MINUTES} minutes`,
        run: q => {
          pass(q, 2)
          washHands(q)
          toast(q, prose(q, 'washed', flag(q, 'washes')))
        },
      },
      {
        label: 'Drink from the tap',
        hint: `${gains(tap)}. Tastes of pennies`,
        run: q => {
          pass(q, tap.minutes)
          stat(q, 'hydration', tap.water)
          toast(q, prose(q, 'tapWater', q.s.clock))
        },
      },
      leave(),
    ],
  }),

  towelAnimal: (c, arg) => ({
    speaker: TOWEL_ANIMAL,
    pages: [
      flag(c, 'tipped')
        ? 'It is still holding the five dollars. It looks taller.'
        : 'Damp. Watchful. It was by the door before.',
    ],
    choices: [
      {
        label: 'Leave it $5',
        hint: 'You are not sure who this helps',
        disabled: flag(c, 'tipped') > 0,
        run: q => {
          stat(q, 'money', -5)
          setFlag(q, 'tipped')
          stat(q, 'suspicion', -10)
          award(q, 'towels')
          narrate(q, 'You put it down and look away. It is gone. Good.')
        },
      },
      {
        label: 'Unfold it',
        hint: 'It is only a towel',
        run: q => {
          removeProps(q, p => p.id === arg)
          setFlag(q, 'greeted', 0)
          toast(q, 'It is only a towel. It is only a towel.')
        },
      },
      leave('Back away'),
    ],
  }),
}
