import { stat } from '../body'
import { GUEST_RELATIONS } from '../constants'
import {
  inEarshot,
  narrate,
  npcName,
  roll,
  say,
  setFlag,
  shortName,
  toast,
  type Ctx,
  type SceneFn,
} from '../context'
import { DIRS, isWater, STEP } from '../grid'
import { nearestProp, nearestTile, pass } from '../minute'
import { settleDown } from '../pastimes'
import { timeAt } from '../time'
import { changePlaces } from '../zombies'
import { followUp } from './follow-up'
import type { Incident, Rule } from './types'

/** Nobody in the pool or at the railing has taken a chair. */
const isAfterChairs = ({ s: { pastime, player, ship } }: Ctx) =>
  pastime ? pastime.id === 'deckChair' : !isWater(ship, player.x, player.y)

const rule: Rule = {
  from: [timeAt(9, 30), timeAt(13)],
  to: timeAt(18),
  ready: c => inEarshot(c, 'rival') && isAfterChairs(c),
}

/** The feud is over, and so is the complaint about it. */
export function makePeace(c: Ctx) {
  setFlag(c, 'rival', 0)
  setFlag(c, 'ally')
  c.y.followUps = c.y.followUps.filter(({ id }) => id !== 'rivalReports')
}

/** Over to the nearest deck chair, and onto it. */
function lieDown(c: Ctx) {
  const { ship, player } = c.s
  const placeOf = (i: number) => ({
    x: i % ship.width,
    y: Math.floor(i / ship.width),
  })
  const chair = placeOf(nearestProp(c, 'deckChair').at)
  /** Which way the chair is from a tile next to it. */
  const wayFrom = (i: number) => {
    const { x, y } = placeOf(i)
    return DIRS.find(dir => {
      const [dx, dy] = STEP[dir]
      return x + dx === chair.x && y + dy === chair.y
    })
  }
  const { at } = nearestTile(c, i => wayFrom(i) !== undefined)
  changePlaces(c, placeOf(at))
  c.s.player = { ...c.s.player, facing: wayFrom(at) ?? player.facing }
  settleDown(c, 'deckChair', chair)
}

const scene: SceneFn = c => ({
  speaker: npcName(c, 'rival'),
  incident: 'deckChairWar',
  pages: [
    "That chair's taken. You can tell by the towel.",
    "I put it there at four in the morning. I haven't even sat in the chair yet.",
  ],
  choices: [
    {
      label: 'Move the towel and lie down',
      hint: "Restful, but +6 suspicion. And you'll make an enemy",
      run: q => {
        stat(q, 'suspicion', 6)
        setFlag(q, 'rival')
        followUp(q, 'rivalReports', roll(q, 80, 140))
        lieDown(q)
        const name = shortName(q, 'rival')
        toast(
          q,
          `${name} isn't yelling. ${name} is writing it all down. That's worse.`,
        )
      },
    },
    {
      label: 'Admire the folding',
      hint: "15 minutes of towel talk. You'll make a friend",
      run: q => {
        pass(q, 15)
        setFlag(q, 'ally')
        say(
          q,
          npcName(q, 'rival'),
          'You noticed the corners! Nobody notices the corners.',
          "If you're ever in trouble with the crew, use my name.",
        )
      },
    },
    {
      label: 'Report the towel to a steward',
      hint: "By the book. The towel's owner won't like it",
      run: q => {
        stat(q, 'suspicion', -6)
        setFlag(q, 'rival')
        followUp(q, 'rivalReports', roll(q, 80, 140))
        say(
          q,
          npcName(q, 'steward'),
          "An unattended towel? Don't touch it. I'll call the towel people.",
        )
      },
    },
    {
      label: 'Walk away',
      hint: "Nobody wins. That's fine",
      run: q => toast(q, 'You have the moral high ground. It has no chairs.'),
    },
  ],
})

const rivalReports: SceneFn = c => ({
  speaker: GUEST_RELATIONS,
  pages: [
    `${shortName(c, 'rival')} has filed a complaint about you.`,
    "It's nine pages long. There's a diagram of the towel.",
  ],
  choices: [
    {
      label: 'Say sorry, with drinks',
      hint: '$15. The feud ends',
      run: q => {
        stat(q, 'money', -15)
        makePeace(q)
        narrate(
          q,
          'The drinks are accepted, and so is the apology. The diagram is getting framed anyway.',
        )
      },
    },
    {
      label: 'Deny everything',
      hint: '+18 suspicion. It goes in your file',
      run: q => {
        stat(q, 'suspicion', 18)
        say(
          q,
          GUEST_RELATIONS,
          "So you deny it. That's going in your file, underlined. Twice.",
        )
      },
    },
  ],
})

export const deckChairWar: Incident = {
  id: 'deckChairWar',
  rule,
  scenes: { deckChairWar: scene, rivalReports },
}
