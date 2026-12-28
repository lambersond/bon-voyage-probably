import { stat } from '../body'
import {
  award,
  inEarshot,
  isOutside,
  narrate,
  npcName,
  say,
  type Ctx,
  type SceneFn,
} from '../context'
import { roomAt, STEP } from '../grid'
import { pass } from '../minute'
import { validateShip } from '../ship'
import { timeAt } from '../time'
import { atHome } from '../undead'
import { freeTile } from './free-tile'
import type { Ship, Spot } from '../types'
import type { Incident, Rule } from './types'

/** Chairs further off than this may be out of sight. */
const IN_REACH = 5

/** Shift a chair nearby by one tile, if the ship stays walkable. */
function nudgeChair(c: Ctx) {
  const { ship, player } = c.s
  const kind = isOutside(c) ? 'deckChair' : 'chair'
  const reach = (p: Spot) => Math.abs(p.x - player.x) + Math.abs(p.y - player.y)
  const chairs = ship.props
    .filter(p => p.kind === kind && reach(p) <= IN_REACH)
    .toSorted((a, b) => reach(a) - reach(b))
  for (const chair of chairs) {
    for (const [dx, dy] of Object.values(STEP)) {
      const x = chair.x + dx
      const y = chair.y + dy
      if (roomAt(ship, x, y)?.id !== chair.roomId) continue
      if (!freeTile(c, y * ship.width + x)) continue
      const moved: Ship = {
        ...ship,
        props: ship.props.map(p => (p === chair ? { ...p, x, y } : p)),
      }
      if (validateShip(atHome(moved)).length > 0) continue
      c.s.ship = moved
      c.ev.push({ t: 'shipChanged' })
      return
    }
  }
}

export function rearrange(c: Ctx) {
  nudgeChair(c)
  stat(c, 'health', 3)
  if (c.y.seen.includes('iceberg')) award(c, 'chairs')
}

const rule: Rule = {
  from: [timeAt(9), timeAt(15)],
  to: timeAt(23, 30),
  ready: c => inEarshot(c, 'chairman') || inEarshot(c, 'band'),
}

const quote = (name: string, text: string) => `${name}: "${text}"`

function pagesFor(c: Ctx, isHit: boolean): string[] {
  const band = npcName(c, 'band')
  const chairman = npcName(c, 'chairman')
  const isBand = inEarshot(c, 'band')
  if (isHit) {
    return [
      'The framed brochure still says UNSINKABLE. Someone has added "so far."',
      isBand
        ? quote(
            band,
            'We played right through the iceberg. Nobody told us to stop.',
          )
        : quote(
            chairman,
            "The ship's lower at one end now. I have to line up every chair all over again.",
          ),
    ]
  }
  return [
    "There's a framed brochure on the wall. It says THE UNSINKABLE SHIP.*",
    'The star leads to small print. The small print has been removed.',
    isBand
      ? quote(band, "We've been told to keep playing, no matter what.")
      : quote(
          chairman,
          "I've been rearranging these deck chairs all day. It feels important.",
        ),
  ]
}

const scene: SceneFn = c => {
  const isHit = c.y.seen.includes('iceberg')
  const isBand = inEarshot(c, 'band')
  return {
    incident: 'unsinkable',
    pages: pagesFor(c, isHit),
    choices: [
      {
        label: isBand
          ? 'Straighten the front row of chairs'
          : 'Help move the deck chairs',
        hint: "15 minutes. It won't change anything",
        run: q => {
          pass(q, 15)
          if (q.s.result) return
          rearrange(q)
          if (isBand)
            return narrate(q, 'You move one chair one inch. The band nods.')
          say(
            q,
            npcName(q, 'chairman'),
            isHit
              ? 'There. If this ship goes down, it goes down tidy. Not that it will.'
              : 'A little to the left... a little more... there. Now I can sleep.',
          )
        },
      },
      {
        label: 'Ask how many lifeboats there are',
        hint: 'It never hurts to ask',
        run: q =>
          narrate(
            q,
            isHit
              ? 'Enough for everyone, and two spares. The crew just counted again.'
              : 'Enough for everyone. The brochure calls them "extra balconies."',
          ),
      },
      {
        label: isBand
          ? 'Ask the band for one more song'
          : 'Ask where that music is coming from',
        hint: isBand
          ? '$10, 10 minutes. They have nowhere to be'
          : "You do hear music. You're fairly sure",
        run: q => {
          if (!isBand) {
            return narrate(
              q,
              "It's the band, way over in the theater. They haven't stopped since the ship left port.",
            )
          }
          pass(q, 10)
          stat(q, 'money', -10)
          stat(q, 'health', 5)
          say(
            q,
            npcName(q, 'band'),
            isHit
              ? "One more, then. And one more after that. It's a long contract."
              : "This one's a slow dance. Just stand there. The ship will do the swaying.",
          )
        },
      },
    ],
  }
}

export const unsinkable: Incident = {
  id: 'unsinkable',
  rule,
  scenes: { unsinkable: scene },
}
