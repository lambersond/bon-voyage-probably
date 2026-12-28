import { expose, harm, stat } from '../body'
import {
  award,
  chance,
  flag,
  has,
  later,
  narrate,
  setFlag,
  type Ctx,
  type SceneFn,
} from '../context'
import {
  clearUrgent,
  minutesFor,
  nearestProp,
  pass,
  setOutbreak,
  setUrgent,
} from '../minute'
import { timeAt } from '../time'
import { howFar } from './utils'
import type { Incident, Rule } from './types'

const rule: Rule = {
  from: [timeAt(10, 30), timeAt(19)],
  to: timeAt(23),
  ready: () => true,
}

const scene: SceneFn = c => {
  const target = nearestProp(c, 'toilet')
  const walk = minutesFor(c, target.steps)
  const minutes = walk + Math.ceil(walk / 4) + 6
  const again = flag(c, 'dashes') > 0
  return {
    incident: 'toiletDash',
    pages: again
      ? ["Oh no. It's happening again."]
      : [
          'Somewhere inside you, a small bell rings.',
          'You need a toilet. A real one. Soon.',
        ],
    choices: [
      {
        label: 'Go. Now.',
        hint: `The nearest one is ${howFar(walk)}. You have ${minutes} minutes`,
        run: q => {
          setFlag(q, 'dashes', flag(q, 'dashes') + 1)
          setUrgent(q, 'toilet', 'Get to a toilet', minutes, target.at)
        },
      },
      {
        label: 'Hold it and think of deserts',
        hint: 'Works half the time. If not, half your time is gone',
        run: q => {
          setFlag(q, 'dashes', flag(q, 'dashes') + 1)
          if (chance(q, 50)) {
            narrate(q, "Dunes. Dry, dry dunes. It passes. You're a camel.")
          } else {
            const left = Math.max(4, Math.ceil(minutes / 2))
            setUrgent(q, 'toilet', 'Get to a toilet', left, target.at)
            narrate(q, 'You thought of an oasis. That was a mistake. Run.')
          }
        },
      },
      {
        label: 'Use that potted plant',
        hint: 'Instant relief, +22 suspicion. People will talk',
        run: q => {
          setFlag(q, 'dashes', flag(q, 'dashes') + 1)
          setFlag(q, 'plant')
          stat(q, 'suspicion', 22)
          setOutbreak(q, q.s.outbreak + (has(q, 'norovirus') ? 1 : 0))
          award(q, 'botanist')
          narrate(
            q,
            'The plant is plastic. It still manages to look disappointed in you.',
            'Up in the corner, a security camera slowly turns away.',
          )
        },
      },
    ],
  }
}

export const toiletDash: Incident = {
  id: 'toiletDash',
  rule,
  scenes: { toiletDash: scene },
}

export function reachToilet(c: Ctx) {
  const spare = c.s.urgent?.minutesLeft ?? 0
  clearUrgent(c)
  pass(c, 4)
  expose(c, 25)
  narrate(
    c,
    spare < 3 ? 'You make it with zero seconds to spare.' : 'You make it.',
    "We'll skip the next part. Now wash your hands. With soap.",
  )
}

/** What happens when the time to reach a toilet runs out. */
export function accident(c: Ctx) {
  const { s } = c
  setOutbreak(c, s.outbreak + (has(c, 'norovirus') ? 2 : 0))
  stat(c, 'hydration', -15)
  stat(c, 'money', -40)
  stat(c, 'suspicion', 12)
  harm(c, 8, has(c, 'norovirus') ? 'norovirus' : 'foodPoisoning')
  later(c, {
    text: {
      pages: [
        "You didn't make it. Nobody has to know.",
        "The ship knows. There's a $40 carpet fee.",
      ],
    },
  })
}
