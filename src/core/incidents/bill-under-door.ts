import { stat } from '../body'
import { GUEST_RELATIONS } from '../constants'
import { inCabin, narrate, type SceneFn } from '../context'
import { pass } from '../minute'
import { timeAt } from '../time'
import { followUp } from './follow-up'
import type { Incident, Rule } from './types'

const rule: Rule = {
  from: [timeAt(11), timeAt(16)],
  to: timeAt(23, 30),
  ready: c => inCabin(c),
}

const scene: SceneFn = () => ({
  incident: 'billUnderDoor',
  pages: [
    'A bill slides under the door. $65. "Door use, in and out."',
    'At the bottom it says THANK YOU ($3).',
  ],
  choices: [
    {
      label: 'Pay the bill',
      hint: '$65 and it goes away',
      run: q => {
        stat(q, 'money', -65)
        stat(q, 'suspicion', -5)
        narrate(
          q,
          'You pay. A receipt slides under the door. Then a bill for the receipt: $1. You pretend not to see it.',
        )
      },
    },
    {
      label: 'Dispute it by phone',
      hint: "45 minutes, +10 suspicion. They'll write your name down",
      run: q => {
        pass(q, 45)
        stat(q, 'suspicion', 10)
        narrate(
          q,
          'You get transferred to nine different people. Two of them are the same guy doing a voice.',
          "In the end, they cancel the bill. They don't sound like they're done with you.",
        )
      },
    },
    {
      label: 'Push it back under the door',
      hint: "Free for now, +12 suspicion. It'll come back bigger",
      run: q => {
        stat(q, 'suspicion', 12)
        followUp(q, 'billBack', 150)
        narrate(
          q,
          'You push the bill back out. A second later, it slides back in. Just an inch.',
        )
      },
    },
  ],
})

const billBack: SceneFn = () => ({
  speaker: GUEST_RELATIONS,
  pages: [
    "About that bill you pushed back out. It's been all alone out there, and it's grown.",
    "It's $95 now. We'd love to just take it, but Legal says you have to sign.",
  ],
  choices: [
    {
      label: 'Sign for it',
      hint: '$95',
      run: q => stat(q, 'money', -95),
    },
    {
      label: 'Refuse to sign',
      hint: "+25 suspicion. They'll take it personally",
      run: q => stat(q, 'suspicion', 25),
    },
  ],
})

export const billUnderDoor: Incident = {
  id: 'billUnderDoor',
  rule,
  scenes: { billUnderDoor: scene, billBack },
}
