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
          label: 'Ask what cures a satisfied guest',
          hint: 'One of them got better right here at the bar',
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
        toast(q, "It tastes like nothing. It's perfect.")
      },
    },
    ...(carries(c, 'ice')
      ? [
          {
            label: 'Hand over the iceberg',
            hint: '10 minutes. A free drink on the rocks. You brought the rocks',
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
                'This ice is ten thousand years old. Finally, something older than the peanuts.',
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
      full ? "You're full. Truly, medically full" : text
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
              text: "It's bread. It's on your side.",
            }),
        },
        {
          label: 'Take some melon',
          hint: hint(`${gains(melon)}. Everybody touched the tongs`),
          disabled: full || busy(c),
          run: q =>
            eat(q, {
              ...melon,
              germs: 16,
              text: "It's mostly water. So are you.",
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
              text: "It's warm and filling. You can still feel it moving.",
            })
            if (chance(q, 50)) poison(q, 60)
          },
        },
        {
          label: 'Use the hand sanitizer',
          hint: "It mostly doesn't work on the stomach bug",
          run: q => {
            q.y.germs = Math.floor((q.y.germs * 9) / 10)
            setFlag(q, 'gelled')
            toast(
              q,
              'Your hands are cold and smell clean. Most of the germs are fine.',
            )
          },
        },
        ...forks(c, 'Pocket a bent fork', q =>
          toast(
            q,
            'Nobody looks up. People leave this buffet with stranger things in their pockets.',
          ),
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
      'One of those satisfied guests grabbed a water. I said, "Four dollars." He snapped right out of it.',
      "Now he's off looking for a manager to complain to. I've never been so proud of a guest.",
      "It's the price that does it. I could print everybody's final bill right now. Why wait until midnight?",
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
            'Go hand these out. Nobody has ever read their bill and stayed calm. Watch out for the teeth.',
          )
        },
      },
      leave('Not now'),
    ],
  }),
}
