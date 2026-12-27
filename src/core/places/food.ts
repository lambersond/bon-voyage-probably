import { expose, poison, stat } from '../body'
import { REMEDIES } from '../constants'
import {
  award,
  carries,
  chance,
  flag,
  npcName,
  open,
  part,
  say,
  setFlag,
  toast,
  type Ctx,
  type SceneChoice,
  type SceneFn,
} from '../context'
import { pass } from '../minute'
import { zombiesOf } from '../undead'
import { FEES, printBills } from '../zombies'
import { gains } from './gains'
import { forks } from './locks'
import { busy, leave, offers } from './offers'
import type { Remedy } from '../types'

const { barWater, bread, melon } = REMEDIES
const STEW = { minutes: 10, health: 16, water: -4 }

/** The bartender knows what helps. */
const hearsay = (c: Ctx): SceneChoice[] =>
  zombiesOf(c.s.ship).length === 0 || carries(c, 'bills')
    ? []
    : [
        {
          label: 'Ask about the one who woke up',
          hint: 'It was loud. It was beautiful',
          run: q => open(q, 'whatHelps'),
        },
      ]

export function barMenu(c: Ctx): SceneChoice[] {
  const { money } = c.s.stats
  return [
    ...hearsay(c),
    ...offers(c, 'barCounter'),
    {
      label: 'Buy water',
      hint: `${gains(barWater)}. Very wet`,
      disabled: money < barWater.cost,
      run: q => {
        stat(q, 'money', -barWater.cost)
        pass(q, barWater.minutes)
        stat(q, 'hydration', barWater.water)
        toast(q, 'It tastes of nothing. It is perfect.')
      },
    },
    ...(carries(c, 'ice')
      ? [
          {
            label: 'Hand over the iceberg',
            hint: '10 minutes. A free drink, on the actual rocks',
            disabled: busy(c),
            run: (q: Ctx) => {
              part(q, 'ice')
              setFlag(q, 'iceDrink')
              pass(q, 10)
              stat(q, 'health', 8)
              award(q, 'rocks')
              say(
                q,
                npcName(q, 'bartender'),
                'Ten thousand years old, this ice. Older than the peanuts.',
              )
            },
          },
        ]
      : []),
  ]
}

function eat(
  c: Ctx,
  meal: Required<Omit<Remedy, 'cost'>> & { germs: number; text: string },
) {
  pass(c, meal.minutes)
  setFlag(c, 'fullUntil', c.s.clock + 90)
  stat(c, 'health', meal.health)
  stat(c, 'hydration', meal.water)
  expose(c, meal.germs + c.s.outbreak)
  toast(c, meal.text)
}

export const foodScenes: Record<string, SceneFn> = {
  buffet: c => {
    const full = flag(c, 'fullUntil') > c.s.clock
    const hint = (text: string) =>
      full ? 'You are full. Truly, medically full' : text
    return {
      pages: ['The buffet. The tongs have met everyone on this ship.'],
      choices: [
        ...offers(c, 'buffetCounter'),
        {
          label: 'Take a bread roll',
          hint: hint(`${gains(bread)}. Nobody ever sued over bread`),
          disabled: full || busy(c),
          run: q =>
            eat(q, {
              ...bread,
              germs: 4,
              text: 'It is bread. It is on your side.',
            }),
        },
        {
          label: 'Take some melon',
          hint: hint(`${gains(melon)}. The tongs were wet first`),
          disabled: full || busy(c),
          run: q =>
            eat(q, {
              ...melon,
              germs: 16,
              text: 'It is mostly water. So are you.',
            }),
        },
        {
          label: 'Try the mystery stew',
          hint: hint(`${gains(STEW)}. It moved a little`),
          disabled: full || busy(c),
          run: q => {
            eat(q, {
              ...STEW,
              germs: 8,
              text: 'It is warm all the way down. All the way.',
            })
            if (chance(q, 50)) poison(q, 60)
          },
        },
        {
          label: 'Use the hand gel',
          hint: 'It mostly does not work on the bug',
          run: q => {
            q.y.germs = Math.floor((q.y.germs * 9) / 10)
            setFlag(q, 'gelled')
            toast(q, 'Your hands are cold and smell of confidence.')
          },
        },
        ...forks(c, 'Pocket a bent fork', q =>
          toast(q, 'Nobody looks. Stranger things go into pockets here.'),
        ),
        leave('Walk on by'),
      ],
    }
  },

  bar: c => ({
    pages: ['The bar. The peanuts have been here longer than the ship.'],
    choices: [...barMenu(c), leave('Nothing, thanks')],
  }),

  whatHelps: c => ({
    speaker: npcName(c, 'bartender'),
    pages: [
      'One of them put a hand on a water. I said four dollars. He woke right up.',
      'He has gone to look for a manager. I have never been so happy for a man.',
      'It is the price that does it. I can print all the final bills now, a few hours early.',
    ],
    choices: [
      {
        label: "Print everybody's final bill",
        hint: `$${FEES.printing}, 2 minutes. Yours is in there, too`,
        run: q => {
          printBills(q)
          say(
            q,
            npcName(q, 'bartender'),
            'There. Nobody has ever read theirs and stayed calm. Mind the teeth.',
          )
        },
      },
      leave('Not now'),
    ],
  }),
}
