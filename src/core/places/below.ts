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
          label: 'Eat in the corner, standing',
          hint: `${gains(meal)}. It is free`,
          disabled: busy(c),
          run: q => {
            setFlag(q, 'fed')
            pass(q, meal.minutes)
            stat(q, 'health', meal.health)
            stat(q, 'hydration', meal.water)
            toast(
              q,
              'It tastes of something. You had forgotten that food could do that.',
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
          hint: `${REVIEW.minutes} minutes. ${REVIEW.suspicion} suspicion. Nobody has ever done it`,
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
      'You turn the page. Tomorrow is reserved already. It is your handwriting.',
    )
  },
})

export const belowScenes: Record<string, SceneFn> = {
  review: c => {
    const host = shortName(c, 'launderer')
    return {
      pages: [
        "The visitors' book. Every page is empty. Somebody has dusted it.",
        'How many stars for the laundry?',
      ],
      choices: [
        stars(
          'Five stars',
          `You write: warm, clean, and nobody tried to sell me anything. ${host} reads it twice, and then irons it.`,
        ),
        stars(
          'Three stars',
          `You write: no view. ${host} nods. It has been said before.`,
        ),
        stars(
          'One star',
          `You write: I was told to be afraid. I was not. ${host} says that is the night shift.`,
        ),
        leave('Close the book'),
      ],
    }
  },
}
