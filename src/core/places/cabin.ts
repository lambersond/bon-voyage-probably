import { stat, washHands } from '../body'
import { TOWEL_ANIMAL } from '../constants'
import {
  award,
  flag,
  has,
  narrate,
  removeProps,
  setFlag,
  toast,
  type Ctx,
  type SceneFn,
} from '../context'
import { endDay } from '../endings'
import { pass } from '../minute'
import { BEDTIME, formatClock } from '../time'
import { busy, leave } from './offers'
import { prose } from './prose'

function bedHint(c: Ctx) {
  if (c.s.clock < BEDTIME) return `From ${formatClock(BEDTIME)}`
  return busy(c)
    ? 'Not while something is happening to you'
    : 'You have survived. More or less'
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
        hint: '60 minutes. Good for you, bad for sightseeing',
        disabled: busy(c),
        run: q => {
          pass(q, 60)
          stat(q, 'health', 15)
          if (has(q, 'norovirus')) q.y.noroUntil -= 60
          narrate(q, 'You sleep. You dream of land. It charges a fee.')
        },
      },
      leave('Not now'),
    ],
  }),

  wardrobe: c => ({
    pages: [
      flag(c, 'jacket')
        ? 'Your wardrobe. There is a gap where the life jacket was.'
        : 'Your wardrobe. One life jacket, orange, folded with real fear.',
    ],
    choices: flag(c, 'jacket')
      ? []
      : [
          {
            label: 'Wear the life jacket',
            hint: 'Hot and ugly. It may save your life once',
            run: q => {
              setFlag(q, 'jacket')
              pass(q, 3)
              toast(q, 'You look ridiculous. You float, though.')
            },
          },
          leave('Too orange'),
        ],
  }),

  sink: c => ({
    pages: [prose(c, 'sink', c.s.player.x + c.s.player.y)],
    choices: [
      {
        label: 'Wash your hands',
        hint: '2 minutes. Keeps you safe for a while',
        run: q => {
          pass(q, 2)
          washHands(q)
          toast(q, prose(q, 'washed', flag(q, 'washes')))
        },
      },
      {
        label: 'Drink from the tap',
        hint: '3 minutes. Tastes of pennies',
        run: q => {
          pass(q, 3)
          stat(q, 'hydration', 25)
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
