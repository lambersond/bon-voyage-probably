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
    "Don't worry. I'm just throwing up everything I've ever eaten.",
    'I have a bucket. It used to be our ice bucket.',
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
          "You're a good person. You're also downwind.",
          "The sink's right there. Use the soap. Please use the soap.",
        )
      },
    },
    {
      label: 'Call the doctor',
      hint: '20 minutes on hold, $25. Keeps the bug from spreading',
      run: q => {
        pass(q, 20)
        stat(q, 'money', -25)
        setOutbreak(q, q.s.outbreak - 1)
        setFlag(q, 'mateSick', 0)
        say(
          q,
          npcName(q, 'doctor'),
          'Please hold. Everyone ahead of you is holding, too. Mostly buckets.',
          "We're sending soap, salts, and a form. That'll be $25.",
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
          'The bug leaves the cabin right behind you. It has big plans for today.',
        )
      },
    },
  ],
})

const mateBetter: SceneFn = c => ({
  speaker: npcName(c, 'mate'),
  pages: [
    "It's me. I'm upright. I ate a cracker.",
    "You held the bucket. Here's $40. We never speak of it again.",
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
      hint: "It wasn't nothing. You'll feel better, though",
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
