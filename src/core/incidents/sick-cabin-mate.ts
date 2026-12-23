import { expose, stat } from '../body'
import {
  inCabin,
  narrate,
  npcName,
  say,
  setFlag,
  type SceneFn,
} from '../context'
import { pass, setOutbreak } from '../minute'
import { timeAt } from '../time'
import { followUp } from './follow-up'
import type { Incident, Rule } from './types'

const rule: Rule = {
  from: [timeAt(8, 3), timeAt(8, 40)],
  to: timeAt(20),
  ready: c => inCabin(c),
  setup: c => setFlag(c, 'mateSick'),
}

const scene: SceneFn = c => ({
  speaker: npcName(c, 'mate'),
  incident: 'sickCabinMate',
  pages: [
    'Do not worry. It is only everything coming out.',
    'There is a bucket. It used to be the ice bucket.',
  ],
  choices: [
    {
      label: 'Hold the bucket',
      hint: '40 minutes, very germy, but kind',
      run: q => {
        pass(q, 40)
        expose(q, 45)
        setFlag(q, 'nursed')
        followUp(q, 'mateBetter', 300)
        say(
          q,
          npcName(q, 'mate'),
          'You are a good person. You are also downwind.',
          'There is a sink there. Use the soap. Please use the soap.',
        )
      },
    },
    {
      label: 'Phone the medic',
      hint: '20 minutes on hold, $25. Keeps it contained',
      run: q => {
        pass(q, 20)
        stat(q, 'money', -25)
        setOutbreak(q, q.s.outbreak - 1)
        setFlag(q, 'mateSick', 0)
        say(
          q,
          npcName(q, 'doctor'),
          'Your call is in a line. The line is also being sick.',
          'We have sent soap, salts and a form. That is $25.',
        )
      },
    },
    {
      label: 'Back out of the room slowly',
      hint: 'Free. The bug will get around, though',
      run: q => {
        setFlag(q, 'avoided')
        setOutbreak(q, q.s.outbreak + 2)
        narrate(
          q,
          'You say "feel better" from the far side of the room.',
          'The bug makes its own plans for the day.',
        )
      },
    },
  ],
})

const mateBetter: SceneFn = c => ({
  speaker: npcName(c, 'mate'),
  pages: [
    'It is me. I am upright. I have eaten a cracker.',
    'You held the bucket. Here is $40 and we never speak of it.',
  ],
  choices: [
    {
      label: 'Take the $40',
      hint: 'You did earn it',
      run: q => {
        stat(q, 'money', 40)
        setFlag(q, 'mateSick', 0)
      },
    },
    {
      label: 'Say it was nothing',
      hint: 'It was not nothing. You feel better, though',
      run: q => {
        stat(q, 'health', 12)
        setFlag(q, 'mateSick', 0)
      },
    },
  ],
})

export const sickCabinMate: Incident = {
  id: 'sickCabinMate',
  rule,
  scenes: { sickCabinMate: scene, mateBetter },
}
