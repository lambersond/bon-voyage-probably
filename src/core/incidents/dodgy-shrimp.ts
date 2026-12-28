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

const TELL_ALL = 'You find yourself recommending the shrimp. To everyone.'

const rule: Rule = {
  from: [timeAt(10, 30), timeAt(16)],
  to: timeAt(21, 30),
  ready: c => hereKind(c) === 'buffet',
}

const scene: SceneFn = c => ({
  speaker: npcName(c, 'cook'),
  incident: 'dodgyShrimp',
  pages: [
    "Shrimp tower! It's been out since Tuesday. We call that resting.",
    'Feel how warm it is? I never heated it up. And the one on top is looking right at you.',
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
        narrate(q, "It's delicious. That's how they get you.", TELL_ALL)
      },
    },
    {
      label: 'Sniff the shrimp',
      hint: "1 minute. Then you'll know",
      run: q => {
        pass(q, 1)
        open(q, 'shrimpSniffed')
      },
    },
    {
      label: 'Politely decline',
      hint: 'Safe, but +4 suspicion. The chef will remember this',
      run: q => {
        stat(q, 'suspicion', 4)
        say(q, npcName(q, 'cook'), 'Smart choice. I mean, how dare you.')
      },
    },
    {
      label: 'Dump the tower in the trash',
      hint: '15 minutes, +12 suspicion. Nobody will thank you',
      run: q => {
        pass(q, 15)
        if (q.s.result) return
        stat(q, 'suspicion', 12)
        binTheShrimp(q)
        narrate(
          q,
          'It takes three trips. After the last one, the trash can slams its own lid.',
        )
      },
    },
  ],
})

const shrimpSniffed: SceneFn = () => ({
  pages: [
    "It smells like low tide in August. Your eyes water. Even a gull wouldn't touch it.",
  ],
  choices: [
    {
      label: 'Put it down and walk away',
      hint: 'Safe. Your best decision of the day',
      run: q => {
        setFlag(q, 'sniffed')
        award(q, 'sniff')
        narrate(q, 'You set it down very gently, like a live grenade.')
      },
    },
    {
      label: 'Eat it anyway',
      hint: "You've been warned. By your own nose",
      run: q => {
        setFlag(q, 'shrimp')
        stat(q, 'health', 6)
        poison(q, 30)
        recommend(q)
        narrate(q, 'You swallow. The shrimp puts up a fight.', TELL_ALL)
      },
    },
  ],
})

export const dodgyShrimp: Incident = {
  id: 'dodgyShrimp',
  rule,
  scenes: { dodgyShrimp: scene, shrimpSniffed },
}
