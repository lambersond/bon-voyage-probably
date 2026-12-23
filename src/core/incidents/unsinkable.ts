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
import { buildWalk, roomAt, STEP } from '../grid'
import { pass } from '../minute'
import { validateShip } from '../ship'
import { timeAt } from '../time'
import { freeTile } from './free-tile'
import type { Ship } from '../types'
import type { Incident, Rule } from './types'

/** Chairs further off than this may be out of sight. */
const IN_REACH = 5

/** Shift a chair nearby by one tile, if the ship stays walkable. */
function nudgeChair(c: Ctx) {
  const { ship, player } = c.s
  const kind = isOutside(c) ? 'deckChair' : 'chair'
  const reach = (p: { x: number; y: number }) =>
    Math.abs(p.x - player.x) + Math.abs(p.y - player.y)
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
      if (buildWalk(moved)[player.y * ship.width + player.x] !== 1) continue
      if (validateShip(moved).length > 0) continue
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
        ? quote(band, 'We played right through it. Nobody said stop.')
        : quote(chairman, 'She is down at one end. I am lining the chairs up.'),
    ]
  }
  return [
    'A framed brochure hangs here. It says THE UNSINKABLE SHIP.*',
    'The star leads to small print. The small print has been removed.',
    isBand
      ? quote(band, 'We have been told to keep playing whatever happens.')
      : quote(chairman, 'I have moved these chairs all day. It feels vital.'),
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
          ? 'Straighten the front row'
          : 'Help move the deck chairs',
        hint: '15 minutes. It will not change anything',
        run: q => {
          pass(q, 15)
          if (q.s.result) return
          rearrange(q)
          if (isBand) return narrate(q, 'One chair, one inch. The band nods.')
          say(
            q,
            npcName(q, 'chairman'),
            isHit
              ? 'There. If she goes, she goes tidy. She will not go.'
              : 'A finger to the left. Yes. Now I can sleep.',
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
              ? 'Enough for all, and two spare. They counted again just now.'
              : 'Enough for all. The brochure calls them "extra balconies."',
          ),
      },
      {
        label: isBand
          ? 'Ask the band for one more'
          : 'Ask if you can hear a band',
        hint: isBand
          ? '$10, 10 minutes. They have nowhere to be'
          : 'You can. You are fairly sure you can',
        run: q => {
          if (!isBand) {
            return narrate(
              q,
              'Faintly, from the theater. They have not stopped since port.',
            )
          }
          pass(q, 10)
          stat(q, 'money', -10)
          stat(q, 'health', 5)
          say(
            q,
            npcName(q, 'band'),
            isHit
              ? 'One more, then. And one after that. It is a long contract.'
              : 'This one has a slow bit. The floor usually helps us with it.',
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
