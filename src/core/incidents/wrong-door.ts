import { stat } from '../body'
import {
  chance,
  hereKind,
  narrate,
  npcName,
  say,
  take,
  toast,
  unlock,
  type Ctx,
  type SceneFn,
} from '../context'
import { contains } from '../grid'
import { pass } from '../minute'
import { timeAt } from '../time'
import type { Incident, Rule } from './types'

/** Whether the door of the crew room is close by. */
function nearCrewRoom(c: Ctx) {
  const { ship, player } = c.s
  if (hereKind(c) === 'crew') return false
  const crew = ship.rooms.find(q => q.kind === 'crew')
  if (!crew) return false
  const walls = {
    x: crew.x - 1,
    y: crew.y - 1,
    w: crew.w + 2,
    h: crew.h + 2,
  }
  return ship.tiles.some((tile, i) => {
    if (tile !== 'crewDoor') return false
    const x = i % ship.width
    const y = Math.floor(i / ship.width)
    return (
      Math.abs(x - player.x) <= 2 &&
      Math.abs(y - player.y) <= 2 &&
      contains(walls, x, y)
    )
  })
}

const rule: Rule = {
  from: [timeAt(9), timeAt(14)],
  to: timeAt(22),
  ready: nearCrewRoom,
  setup: c => unlock(c, r => r.kind === 'crew'),
}

const scene: SceneFn = () => ({
  incident: 'wrongDoor',
  pages: [
    'A door marked CREW ONLY is open. The latch has given up.',
    'Inside: stacked boxes, a photocopier, and a list of names.',
  ],
  choices: [
    {
      label: 'Read the list',
      hint: 'Useful one day. The crew will notice today',
      run: q => {
        pass(q, 4)
        take(q, 'names')
        stat(q, 'suspicion', 20)
        narrate(
          q,
          'It is a list of guests by how much they would be missed.',
          'You are near the bottom. You take a copy. The copier is loud.',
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
            'Inspector! Of course. All of this was about to be in order.',
            'You are handed $20 and a cookie. It is best not to ask.',
          )
        } else {
          stat(q, 'suspicion', 28)
          say(
            q,
            npcName(q, 'security'),
            'We had the inspector in last week. He is still in.',
          )
        }
      },
    },
    {
      label: 'Close it and tell a steward',
      hint: '10 minutes. Very good of you',
      run: q => {
        pass(q, 10)
        stat(q, 'suspicion', -12)
        say(
          q,
          npcName(q, 'steward'),
          'What door? Good. That is the right answer. Thank you.',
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
