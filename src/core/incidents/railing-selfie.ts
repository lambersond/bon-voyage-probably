import { harm, stat } from '../body'
import {
  carries,
  chance,
  inEarshot,
  isOutside,
  narrate,
  npcName,
  open,
  type Ctx,
  type SceneFn,
} from '../context'
import { die } from '../endings'
import { pass } from '../minute'
import { timeAt } from '../time'
import type { Incident, Rule } from './types'

const besideTile = (c: Ctx, tile: string) => {
  const { x, y } = c.s.player
  const { width, tiles } = c.s.ship
  const i = y * width + x
  return [i - width, i + width, i - 1, i + 1].some(n => tiles[n] === tile)
}

const rule: Rule = {
  from: [timeAt(10), timeAt(16)],
  to: timeAt(20, 30),
  ready: c => isOutside(c) && besideTile(c, 'railing'),
}

const scene: SceneFn = c => {
  const fan = inEarshot(c, 'influencer')
  return {
    speaker: fan ? npcName(c, 'influencer') : 'Someone with a camera',
    incident: 'railingSelfie',
    pages: [
      'Stop! That light! Let me take you at the rail.',
      'The rail creaks. A sign says DO NOT CLIMB. A shoe is under it.',
    ],
    choices: [
      {
        label: 'Stand here and smile',
        hint: 'Safe. Slightly dull',
        run: q => {
          stat(q, 'health', 3)
          narrate(q, 'Nice. You look like a passport that had lunch.')
        },
      },
      {
        label: 'Lean back on the rail',
        hint: 'The rail does not like you. You may get hurt',
        run: q => {
          if (chance(q, 50)) {
            harm(q, 20, 'injury')
            narrate(q, 'The rail gives an inch. Your back gives two.')
          } else {
            stat(q, 'money', 25)
            narrate(q, 'Superb. It sells at once. You are given $25.')
          }
        },
      },
      {
        label: 'Climb up one rung',
        hint: 'This is how people fall in',
        run: q => open(q, 'railingClimb'),
      },
    ],
  }
}

const railingClimb: SceneFn = c => ({
  pages: [
    'You are on the first rung. The wind has noticed you.',
    'A steward shouts "NO." A gull shouts something similar.',
  ],
  choices: [
    {
      label: 'Get down',
      hint: 'Alive, and a bit embarrassed',
      run: q => {
        stat(q, 'suspicion', 6)
        narrate(q, 'You climb down. The gull goes back to its fries.')
      },
    },
    {
      label: 'Both arms up',
      hint: carries(c, 'jacket')
        ? 'Wet rail. People fall in like this. You have a life jacket'
        : 'Wet rail. People fall in like this. You have no life jacket',
      run: q => {
        if (!carries(q, 'jacket')) return die(q, 'overboard')
        harm(q, 45, 'overboard')
        stat(q, 'suspicion', 15)
        pass(q, 30)
        narrate(
          q,
          'You slip. You go in. You come up. The life jacket has a whistle.',
          'You are fished out by the hood and charged for the net.',
        )
      },
    },
  ],
})

export const railingSelfie: Incident = {
  id: 'railingSelfie',
  rule,
  scenes: { railingSelfie: scene, railingClimb },
}
