import { stat } from '../body'
import { REMEDIES } from '../constants'
import {
  award,
  flag,
  narrate,
  open,
  setFlag,
  shortName,
  toast,
  type Ctx,
  type SceneChoice,
  type SceneFn,
} from '../context'
import { pass } from '../minute'
import { gains } from './gains'
import { busy, leave } from './offers'

const { meal } = REMEDIES

/** What a review takes, and what it does for whoever writes it. */
const REVIEW = { minutes: 10, suspicion: -15 } as const

/** The crew eats well. One plate a day is left over. */
export const meals = (c: Ctx): SceneChoice[] =>
  flag(c, 'fed')
    ? []
    : [
        {
          label: 'Eat in the corner, standing up',
          hint: `${gains(meal)}. It's free`,
          disabled: busy(c),
          run: q => {
            setFlag(q, 'fed')
            pass(q, meal.minutes)
            stat(q, 'health', meal.health)
            stat(q, 'hydration', meal.water)
            toast(
              q,
              "It actually tastes like something. You'd forgotten that food could do that.",
            )
          },
        },
      ]

/** Nobody has ever reviewed the laundry. */
export const reviews = (c: Ctx): SceneChoice[] =>
  flag(c, 'reviewed')
    ? []
    : [
        {
          label: 'Write a review',
          hint: `${REVIEW.minutes} minutes. ${REVIEW.suspicion} suspicion. Nobody has ever written one`,
          disabled: busy(c),
          run: q => open(q, 'review'),
        },
      ]

const stars = (label: string, text: string): SceneChoice => ({
  label,
  run: q => {
    setFlag(q, 'reviewed')
    award(q, 'review')
    pass(q, REVIEW.minutes)
    stat(q, 'suspicion', REVIEW.suspicion)
    narrate(
      q,
      text,
      "You're the first guest to leave a review. You may also be the first guest to leave.",
    )
  },
})

export const belowScenes: Record<string, SceneFn> = {
  review: c => {
    const host = shortName(c, 'launderer')
    return {
      pages: [
        'The guest book. It gets dusted a lot more often than it gets opened.',
        'How many stars for the laundry?',
      ],
      choices: [
        stars(
          'Five stars',
          `You write: "Warm, clean, and nobody tried to sell me anything." ${host} reads it twice, then irons it.`,
        ),
        stars(
          'Three stars',
          `You write: "Very clean, but no ocean view." ${host} knocks on the wall. The ocean is right behind it.`,
        ),
        stars(
          'One star',
          `You write: "I was told this place is scary. It isn't." ${host} says to come back for the night shift.`,
        ),
        leave('Close the book'),
      ],
    }
  },
}
