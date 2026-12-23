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
    'There is a thank-you line. It says THANK YOU ($3).',
  ],
  choices: [
    {
      label: 'Pay the bill',
      hint: '$65 and it goes away',
      run: q => {
        stat(q, 'money', -65)
        stat(q, 'suspicion', -5)
        narrate(q, 'You pay. A receipt slides under. It is itemized: $1.')
      },
    },
    {
      label: 'Dispute it by phone',
      hint: '45 minutes. They will write your name down',
      run: q => {
        pass(q, 45)
        stat(q, 'suspicion', 10)
        narrate(
          q,
          'You are passed between nine people. Two of them are the same.',
          'They withdraw the bill. They do not sound finished.',
        )
      },
    },
    {
      label: 'Push it back under',
      hint: 'Free for now. It will return, larger',
      run: q => {
        stat(q, 'suspicion', 12)
        followUp(q, 'billBack', 150)
        narrate(q, 'It goes out. A second later it comes in an inch.')
      },
    },
  ],
})

const billBack: SceneFn = () => ({
  speaker: GUEST_RELATIONS,
  pages: [
    'About your bill. It has been out there on its own. It has grown.',
    'It is $95 now. We have taken it, to save you the trouble.',
  ],
  choices: [
    {
      label: 'Sign for it',
      hint: '$95',
      run: q => stat(q, 'money', -95),
    },
    {
      label: 'Refuse to sign',
      hint: 'Free. They will take it personally',
      run: q => stat(q, 'suspicion', 25),
    },
  ],
})

export const billUnderDoor: Incident = {
  id: 'billUnderDoor',
  rule,
  scenes: { billUnderDoor: scene, billBack },
}
