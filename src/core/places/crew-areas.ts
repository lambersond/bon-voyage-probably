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
  type SceneFn,
} from '../context'
import { leave } from './offers'
import { prose } from './prose'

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

  crate: c => ({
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
  }),
}
