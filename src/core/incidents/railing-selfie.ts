import { harm, stat } from '../body'
import {
  carries,
  chance,
  inEarshot,
  isOutside,
  narrate,
  npcName,
  open,
  say,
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
  const speaker = inEarshot(c, 'influencer')
    ? npcName(c, 'influencer')
    : 'Someone with a camera'
  return {
    speaker,
    incident: 'railingSelfie',
    pages: [
      'Stop! That light is perfect! Let me get a picture of you at the rail.',
      "Ignore the creaking. And the DO NOT CLIMB sign. And the shoe. That's from the last guy.",
    ],
    choices: [
      {
        label: 'Stand here and smile',
        hint: 'Safe, and a little boring',
        run: q => {
          stat(q, 'health', 3)
          say(
            q,
            speaker,
            'Nice! You look like your passport photo, but windier.',
          )
        },
      },
      {
        label: 'Lean back on the rail',
        hint: 'A better picture, if the rail holds. You may get hurt',
        run: q => {
          if (chance(q, 50)) {
            harm(q, 20, 'injury')
            narrate(q, 'The rail gives an inch. Your back gives two.')
          } else {
            stat(q, 'money', 25)
            say(
              q,
              speaker,
              "Amazing! I sold that one before I put the camera down. Here's $25 for you.",
            )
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
    "You're on the first rung. The wind has noticed you.",
    'A steward shouts "NO." A gull shouts something similar.',
  ],
  choices: [
    {
      label: 'Get down',
      hint: 'Alive, but +6 suspicion. Also a bit embarrassed',
      run: q => {
        stat(q, 'suspicion', 6)
        narrate(q, 'You climb down. The gull goes back to its fries.')
      },
    },
    {
      label: 'Put both arms in the air',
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
          'You slip. You fall in. You come back up. Luckily, your life jacket has a whistle.',
          'The crew fishes you out with a net, measures you, makes a note, and releases you on deck.',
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
