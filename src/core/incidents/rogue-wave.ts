import { harm } from '../body'
import { SHIP_SPEAKERS } from '../constants'
import {
  award,
  carries,
  flag,
  isOutside,
  later,
  setFlag,
  toast,
  type Ctx,
  type SceneFn,
} from '../context'
import { die } from '../endings'
import { isOnMainDeck, tileAt } from '../grid'
import { isIndoors, minutesFor, nearestTile, pass, setUrgent } from '../minute'
import { timeAt } from '../time'
import { howFar } from './utils'
import type { Incident, Rule } from './types'

function isByRail({ s }: Ctx) {
  const { x, y } = s.player
  const near = [-1, 0, 1]
  return near.some(dy =>
    near.some(dx => tileAt(s.ship, x + dx, y + dy) === 'railing'),
  )
}

const rule: Rule = {
  from: [timeAt(11), timeAt(21)],
  to: timeAt(23),
  ready: () => true,
}

const scene: SceneFn = c => {
  const outside = isOutside(c)
  const shelter = nearestTile(c, i => isIndoors(c, i))
  const walk = minutesFor(c, shelter.steps)
  const minutes = Math.max(12, walk + 6)
  const start = (q: Ctx) => setUrgent(q, 'wave', '', minutes)
  return {
    speaker: SHIP_SPEAKERS,
    incident: 'rogueWave',
    pages: [
      `In ${minutes} minutes there will be a slight ripple.`,
      'The ripple is taller than the ship. Kindly be inside, away from it.',
    ],
    choices: [
      {
        label: outside ? 'Get indoors' : 'Carry on, but stay indoors',
        hint: outside
          ? `The nearest door is ${howFar(walk)}`
          : 'Safe enough. Mind the walls',
        run: start,
      },
      {
        label: 'Hold on to something right here',
        hint: outside
          ? 'You are outside. This will hurt a lot'
          : `${minutes} minutes. Not a scratch`,
        run: q => {
          start(q)
          setFlag(q, 'braced')
          pass(q, minutes)
        },
      },
      ...(isOnMainDeck(c.s.ship, c.s.player)
        ? [
            {
              label: outside
                ? 'Stay out here and film it'
                : 'Go out and film it',
              hint: 'By the rail you will be swept off without a life jacket',
              run: (q: Ctx) => {
                start(q)
                setFlag(q, 'filming')
                if (outside) pass(q, minutes)
                else toast(q, 'You check your battery. The sea checks yours.')
              },
            },
          ]
        : []),
    ],
  }
}

export const rogueWave: Incident = {
  id: 'rogueWave',
  rule,
  scenes: { rogueWave: scene },
}

export function waveHits(c: Ctx) {
  c.ev.push({ t: 'shake' })
  const outside = isOutside(c)
  const braced = flag(c, 'braced') > 0
  setFlag(c, 'braced', 0)
  if (!outside) {
    if (!braced) harm(c, 5, 'injury')
    later(c, {
      text: {
        pages: [
          'The whole ship leans, thinks about it, and leans back.',
          braced
            ? 'You were holding on. A dessert cart goes by at speed. You nod.'
            : 'You meet a wall. It was not looking either.',
        ],
      },
    })
    return
  }
  if (isByRail(c) && !carries(c, 'jacket') && !braced) {
    return die(c, 'rogueWave')
  }
  harm(c, braced ? 35 : 50, 'rogueWave')
  if (c.s.result) return
  award(c, 'frontRow')
  later(c, {
    text: {
      pages: [
        'The sea comes aboard, looks around, and leaves with your shoes.',
        'You are alive. You are mostly salt.',
      ],
    },
  })
}
