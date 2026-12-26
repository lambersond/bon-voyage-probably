import { poison, stat } from '../body'
import {
  award,
  chance,
  hereKind,
  narrate,
  npcName,
  open,
  say,
  setFlag,
  type SceneFn,
} from '../context'
import { pass } from '../minute'
import { timeAt } from '../time'
import { binTheShrimp, recommend } from './zombies'
import type { Incident, Rule } from './types'

const TELL_ALL = 'You find yourself recommending it. To everyone.'

const rule: Rule = {
  from: [timeAt(10, 30), timeAt(16)],
  to: timeAt(21, 30),
  ready: c => hereKind(c) === 'buffet',
}

const scene: SceneFn = c => ({
  speaker: npcName(c, 'cook'),
  incident: 'dodgyShrimp',
  pages: [
    'Shrimp tower! It has been out since Tuesday. That is called resting.',
    'You feel heat coming off it. One of the shrimp is facing you.',
  ],
  choices: [
    {
      label: 'Eat the shrimp',
      hint: 'Free, filling, and warm',
      run: q => {
        stat(q, 'health', 10)
        setFlag(q, 'shrimp')
        if (chance(q, 75)) poison(q, 45)
        recommend(q)
        narrate(q, 'It is delicious. That is how they get you.', TELL_ALL)
      },
    },
    {
      label: 'Sniff the shrimp',
      hint: '1 minute. You will know',
      run: q => {
        pass(q, 1)
        open(q, 'shrimpSniffed')
      },
    },
    {
      label: 'Politely decline',
      hint: 'Safe. The cook will remember',
      run: q => {
        stat(q, 'suspicion', 4)
        say(q, npcName(q, 'cook'), 'More for me, then. No. More for them.')
      },
    },
    {
      label: 'Tip the tower into the trash',
      hint: '15 minutes, +12 suspicion. Nobody will thank you',
      run: q => {
        pass(q, 15)
        if (q.s.result) return
        stat(q, 'suspicion', 12)
        binTheShrimp(q)
        narrate(
          q,
          'It takes three trips. After the last one, the lid closes by itself.',
        )
      },
    },
  ],
})

const shrimpSniffed: SceneFn = () => ({
  pages: ['It smells of low tide and a decision. Your eyes water.'],
  choices: [
    {
      label: 'Put it down and walk away',
      hint: 'Your nose has earned this',
      run: q => {
        setFlag(q, 'sniffed')
        award(q, 'sniff')
        narrate(q, 'You set it down gently, as one would a grenade.')
      },
    },
    {
      label: 'Eat it anyway',
      hint: 'You have been told. By your own nose',
      run: q => {
        setFlag(q, 'shrimp')
        stat(q, 'health', 6)
        poison(q, 30)
        recommend(q)
        narrate(q, 'You swallow. Something swallows back.', TELL_ALL)
      },
    },
  ],
})

export const dodgyShrimp: Incident = {
  id: 'dodgyShrimp',
  rule,
  scenes: { dodgyShrimp: scene, shrimpSniffed },
}
