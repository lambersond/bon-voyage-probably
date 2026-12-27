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
      ? 'Forty tip jars. They are empty again. They are used to it.'
      : 'Forty tip jars, one for each bar of the company. So this is where they go.',
  ],
  choices: flag(c, 'jars')
    ? []
    : [
        {
          label: 'Take the tips',
          hint: '$60, +15 suspicion. Somebody has counted them',
          run: q => {
            setFlag(q, 'jars')
            stat(q, 'money', 60)
            stat(q, 'suspicion', 15)
            toast(q, '$60, all in ones. They smell of limes.')
          },
        },
        leave('Leave them to head office'),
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
          hint: 'You will not be able to unknow it',
          run: q => {
            take(q, 'names')
            stat(q, 'suspicion', 15)
            narrate(
              q,
              'Under the brochures: a list of guests nobody would miss.',
              'You are on page two. You take a copy, for later.',
            )
          },
        },
        leave('Leave it shut'),
      ],
})

export const crewAreaScenes: Record<string, SceneFn> = {
  helm: c => ({
    pages: [
      'The wheel. It is smaller than you hoped and warmer than you like.',
    ],
    choices: [
      {
        label: 'Give it a little turn',
        hint: 'The crew will be furious',
        disabled: flag(c, 'steered') > 0,
        run: q => {
          setFlag(q, 'steered')
          stat(q, 'suspicion', 35)
          q.ev.push({ t: 'shake' })
          say(
            q,
            npcName(q, 'captain'),
            'NO. No. We go that way. We have always gone that way.',
          )
        },
      },
      leave('Hands behind your back'),
    ],
  }),

  console: c => ({
    pages: [prose(c, 'console', c.s.player.x + c.s.player.y)],
    choices: [
      {
        label: 'Press something',
        hint: 'You will be heard',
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
