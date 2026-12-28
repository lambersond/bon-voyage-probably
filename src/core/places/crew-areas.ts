import { stat } from '../body'
import {
  carries,
  flag,
  narrate,
  npcName,
  say,
  setFlag,
  take,
  toast,
  type Ctx,
  type Scene,
  type SceneFn,
} from '../context'
import { offLimits } from '../grid'
import { leave } from './offers'
import { prose } from './prose'

/** Where the tips go that people leave in the jar at the bar. */
const tips = (c: Ctx): Scene => ({
  pages: [
    flag(c, 'jars')
      ? "Forty tip jars, all empty again. They're used to it."
      : 'Forty tip jars, one from every bar the company owns. So this is where the tips go.',
  ],
  choices: flag(c, 'jars')
    ? []
    : [
        {
          label: 'Take the tips',
          hint: '$60, +15 suspicion. Somebody already counted it',
          run: q => {
            setFlag(q, 'jars')
            stat(q, 'money', 60)
            stat(q, 'suspicion', 15)
            toast(q, '$60, all in ones. They smell like limes.')
          },
        },
        leave('Leave them for head office'),
      ],
})

/** A list that no guest should see. */
const names = (c: Ctx): Scene => ({
  pages: [prose(c, 'crate', c.s.player.x * 3 + c.s.player.y)],
  choices: carries(c, 'names')
    ? []
    : [
        {
          label: 'Look inside',
          hint: "+15 suspicion. You won't be able to unsee it",
          run: q => {
            take(q, 'names')
            stat(q, 'suspicion', 15)
            narrate(
              q,
              'At the very bottom: a list of guests nobody would miss.',
              "You're on page two. You take a copy, for later.",
            )
          },
        },
        leave('Leave it shut'),
      ],
})

export const crewAreaScenes: Record<string, SceneFn> = {
  helm: c => ({
    pages: [
      "The ship's wheel. It's smaller than you hoped, and nobody is holding it.",
    ],
    choices: [
      {
        label: 'Give it a little turn',
        hint: '+35 suspicion. The crew will be furious',
        disabled: flag(c, 'steered') > 0,
        run: q => {
          setFlag(q, 'steered')
          stat(q, 'suspicion', 35)
          q.ev.push({ t: 'shake' })
          say(
            q,
            npcName(q, 'captain'),
            'NO. No. This ship goes straight ahead. It has always gone straight ahead.',
          )
        },
      },
      leave('Keep your hands behind your back'),
    ],
  }),

  console: c => ({
    pages: [prose(c, 'console', c.s.player.x + c.s.player.y)],
    choices: [
      {
        label: 'Press something',
        hint: '+8 suspicion. Everybody is going to hear it',
        run: q => {
          stat(q, 'suspicion', 8)
          toast(q, 'It was the horn. It was very much the horn.')
        },
      },
      leave('Press nothing'),
    ],
  }),

  /** arg is the id of the crate. One of those in the head office is special. */
  crate: (c, id) =>
    id === 'crate1' && offLimits(c.s.ship, c.s.player) > 0 ? tips(c) : names(c),
}
