import { expose } from '../body'
import {
  addProps,
  hereKind,
  narrate,
  npcName,
  removeProps,
  say,
  setFlag,
  toast,
  type Ctx,
  type SceneFn,
} from '../context'
import { isOnMainDeck, lookup, STEP } from '../grid'
import { pass, setOutbreak } from '../minute'
import { timeAt } from '../time'
import { freeTile } from './free-tile'
import type { Incident, Rule } from './types'

/** A line across the corridor, just ahead of the player. */
function spillTiles(c: Ctx): number[] {
  const { ship, player } = c.s
  const [dx, dy] = STEP[player.facing]
  const from = player.y * ship.width + player.x
  const step = dy * ship.width + dx
  const side = dx === 0 ? 1 : ship.width
  const isHall = (i: number) =>
    ship.tiles[i] === 'carpet' &&
    ship.rooms[lookup(ship).room[i]! - 1]?.kind === 'corridor'
  if (lookup(ship).walk[from + step] !== 1) return []
  const ahead = from + step * 2
  if (!isHall(from + step) || !isHall(ahead)) return []
  return [ahead, ahead - side, ahead + side].filter(
    i => isHall(i) && freeTile(c, i),
  )
}

const rule: Rule = {
  from: [timeAt(9), timeAt(15)],
  to: timeAt(21),
  // Further down, a corridor is often the only way there is.
  ready: c =>
    isOnMainDeck(c.s.ship, c.s.player) &&
    hereKind(c) === 'corridor' &&
    spillTiles(c).length > 0,
  setup: c => {
    addProps(c, 'puddle', spillTiles(c))
    setFlag(c, 'mopAt', c.s.clock + 60)
    setOutbreak(c, c.s.outbreak + 1)
  },
}

const scene: SceneFn = c => ({
  incident: 'publicVomiting',
  pages: [
    'Up ahead, a man in a visor stops, thinks, and throws up.',
    'It covers the whole corridor. He was very thorough.',
  ],
  choices: [
    {
      label: 'Hop over it',
      hint: 'Quick. Some of it will come with you',
      run: q => {
        setFlag(q, 'hopUntil', q.s.clock + 4)
        expose(q, 30)
        narrate(q, 'You hold your breath and pick your moment. Hop now.')
      },
    },
    {
      label: 'Wait for the mop',
      hint: '20 minutes, and perfectly safe',
      disabled: c.y.urgent !== undefined,
      run: q => {
        pass(q, 20)
        removeProps(q, p => p.kind === 'puddle')
        say(
          q,
          npcName(q, 'steward'),
          'All done. I used soap. I used all the soap.',
        )
      },
    },
    {
      label: 'Go another way',
      hint: "It'll be there for an hour. Don't step in it",
      run: q => toast(q, 'You turn around with dignity.'),
    },
  ],
})

export const publicVomiting: Incident = {
  id: 'publicVomiting',
  rule,
  scenes: { publicVomiting: scene },
}
