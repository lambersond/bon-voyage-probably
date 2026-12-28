import { expose, harm } from '../body'
import {
  carries,
  flag,
  has,
  hereKind,
  isOutside,
  openNext,
  setFlag,
  toast,
  type Ctx,
} from '../context'
import { callOut } from '../favors'
import { countLap } from '../goals'
import { isWater } from '../grid'
import { checkIncidents, countCrew, reachMuster } from '../incidents'
import { cleanUp } from '../minute'
import { lookAround, passStairs } from '../places'
import { payUp } from '../zombies'

/** Steps in the dark between bruises. */
const STUMBLE = 14

/** What the new tile does to the player. */
export function underfoot(c: Ctx) {
  const { s } = c
  const outside = isOutside(c)
  if (outside && !isWater(s.ship, s.player.x, s.player.y)) countLap(c)
  passStairs(c)
  if (flag(c, 'hopUntil') < s.clock && isInPuddle(c)) {
    expose(c, 45)
    harm(c, 2, 'injury')
    toast(
      c,
      "You step in the puddle and slide a good ten feet. You're going to want soap.",
    )
  }
  if (has(c, 'dark') && !carries(c, 'glowStick') && !s.result && !outside) {
    stumble(c)
  }
}

function isInPuddle({ s }: Ctx) {
  const { x, y } = s.player
  return s.ship.props.some(p => p.kind === 'puddle' && p.x === x && p.y === y)
}

function stumble(c: Ctx) {
  const steps = flag(c, 'darkSteps') + 1
  setFlag(c, 'darkSteps', steps)
  if (steps % STUMBLE !== 0) return
  harm(c, 4, 'injury')
  toast(c, 'You find a corner in the dark. With your shin.')
}

/** After every action: arrivals, waiting dialogue, then new trouble. */
export function settle(c: Ctx) {
  if (c.s.result) return
  payUp(c)
  cleanUp(c)
  const mustering = c.y.urgent?.kind === 'muster'
  if (!c.s.dialogue && mustering && hereKind(c) === 'muster') reachMuster(c)
  if (!c.s.dialogue) openNext(c)
  if (!c.s.dialogue && !c.s.result) checkIncidents(c)
  if (!c.s.dialogue && !c.s.result) countCrew(c)
  if (c.s.dialogue || c.s.result) return
  callOut(c)
  lookAround(c)
}
