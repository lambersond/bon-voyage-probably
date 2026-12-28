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
import { SAFE } from './constants'
import { gains } from './gains'
import { forks, isSafeOpen, pinsLeft, tryLock } from './locks'
import { busy, leave, withLeave } from './offers'
import { prose } from './prose'

const { nap, tap } = REMEDIES

function bedHint(c: Ctx) {
  if (c.s.clock < BEDTIME) return `Not before ${formatClock(BEDTIME)}`
  return busy(c)
    ? 'Not while a countdown is running'
    : 'You survived. More or less'
}

/** An hour is a long time without a drink. */
const isTooDry = (c: Ctx) => c.s.stats.hydration < WATER.heals

function napHint(c: Ctx) {
  if (isTooDry(c)) return 'Too thirsty to sleep. Drink first'
  return has(c, 'norovirus')
    ? `${nap.minutes} minutes. The bug leaves an hour sooner`
    : `${gains(nap)}. The cruise goes on without you`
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
        label: 'Pick the lock on the safe',
        hint: `${pinsLeft(c, SAFE)}. It's your own safe. Nobody minds`,
        run: q => tryLock(q, SAFE),
      },
    ]
  }
  if (flag(c, 'ownFork')) return []
  const go = (q: Ctx) => {
    setFlag(q, 'ownFork')
    open(q, 'wardrobe')
  }
  const hint = "It fits the keyhole. That's probably how it got bent"
  return forks(c, 'Take the bent fork', go, hint)
}

export const cabinScenes: Record<string, SceneFn> = {
  bed: c => ({
    pages: [
      flag(c, 'greeted')
        ? 'Your bed. A towel elephant has turned down the corner.'
        : "Your bed. There's a chocolate on the pillow, and a bill for the chocolate.",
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
          narrate(
            q,
            "You dream you're back on dry land. Even in the dream, there's a resort fee.",
          )
        },
      },
      leave('Not now'),
    ],
  }),

  wardrobe: c => {
    const isWorn = carries(c, 'jacket')
    const jacket: SceneChoice = {
      label: 'Wear the life jacket',
      hint: "It's hot and ugly, and it might save your life",
      run: q => {
        take(q, 'jacket')
        pass(q, 3)
        toast(q, "You look ridiculous. You'll float, though.")
      },
    }
    return {
      pages: [
        isWorn
          ? "Your closet. There's a gap where the life jacket used to be."
          : 'Your closet. One life jacket hangs inside, in an orange you could see from space.',
        isSafeOpen(c)
          ? 'The safe is open. The card with the code is still in there.'
          : "There's a safe, too. It's locked. The code is on a card. The card is in the safe.",
      ],
      choices: withLeave(
        [...(isWorn ? [] : [jacket]), ...safe(c)],
        isWorn ? 'Shut the closet' : 'Too orange',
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
        hint: `${gains(tap)}. Tastes like pennies`,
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
        ? "Word got around about your five dollars. This one's sitting up straighter than before."
        : "It's a damp towel, folded into an animal. A minute ago it was over by the door.",
    ],
    choices: [
      {
        label: 'Leave it $5',
        hint: "You're not sure who this helps",
        disabled: flag(c, 'tipped') > 0,
        run: q => {
          stat(q, 'money', -5)
          setFlag(q, 'tipped')
          stat(q, 'suspicion', -10)
          award(q, 'towels')
          narrate(
            q,
            'You put the money down and look away. When you look back, the animal has it.',
          )
        },
      },
      {
        label: 'Unfold it',
        hint: "It's only a towel",
        run: q => {
          removeProps(q, p => p.id === arg)
          setFlag(q, 'greeted', 0)
          toast(q, "It's only a towel. It's only a towel.")
        },
      },
      leave('Back away'),
    ],
  }),
}
