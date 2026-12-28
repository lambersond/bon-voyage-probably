import { stat } from '../body'
import {
  chance,
  hereKind,
  narrate,
  npcName,
  roomName,
  say,
  take,
  toast,
  unlock,
  type Ctx,
  type SceneFn,
} from '../context'
import { doorsOf } from '../grid'
import { pass } from '../minute'
import { timeAt } from '../time'
import type { Incident, Rule } from './types'

/** Whether the door of the office is close by. */
function nearOffice(c: Ctx) {
  const { ship, player } = c.s
  if (hereKind(c) === 'crew') return false
  const doors = doorsOf(ship, room => room.kind === 'crew')
  return [...doors.keys()].some(
    i =>
      Math.abs((i % ship.width) - player.x) <= 2 &&
      Math.abs(Math.floor(i / ship.width) - player.y) <= 2,
  )
}

const rule: Rule = {
  from: [timeAt(9), timeAt(14)],
  to: timeAt(22),
  ready: nearOffice,
  setup: c => unlock(c, r => r.kind === 'crew'),
}

const scene: SceneFn = c => ({
  incident: 'wrongDoor',
  pages: [
    `A door marked ${roomName(c, 'crew').toUpperCase()} is open. The latch has given up.`,
    'Inside: stacked boxes, a photocopier, and a list of names.',
  ],
  choices: [
    {
      label: 'Read the list',
      hint: '+20 suspicion. A list like that could be useful one day',
      run: q => {
        pass(q, 4)
        take(q, 'names')
        stat(q, 'suspicion', 20)
        narrate(
          q,
          "It's a list of guests, ranked by how much they'd be missed.",
          "You're near the bottom. You make a copy. The copier is very loud.",
        )
      },
    },
    {
      label: 'Announce a surprise inspection',
      hint: 'Bold. It could go very well or very badly',
      run: q => {
        pass(q, 10)
        if (chance(q, 55)) {
          stat(q, 'suspicion', -20)
          stat(q, 'money', 20)
          say(
            q,
            npcName(q, 'security'),
            'Inspector! Of course. We were just about to put all of this in order.',
            "Here's $20 and a cookie for your trouble. This inspection never happened.",
          )
        } else {
          stat(q, 'suspicion', 28)
          say(
            q,
            npcName(q, 'security'),
            "We had an inspector last week. He's still in here somewhere.",
          )
        }
      },
    },
    {
      label: 'Close it and tell a steward',
      hint: '10 minutes. Very responsible of you',
      run: q => {
        pass(q, 10)
        stat(q, 'suspicion', -12)
        say(
          q,
          npcName(q, 'steward'),
          "What door? That's what we both say if anyone asks. Thank you.",
        )
      },
    },
    {
      label: 'Keep walking',
      hint: 'You saw nothing',
      run: q => toast(q, 'You develop a sudden interest in the ceiling.'),
    },
  ],
})

export const wrongDoor: Incident = {
  id: 'wrongDoor',
  rule,
  scenes: { wrongDoor: scene },
}
