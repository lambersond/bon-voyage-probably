import { harm, stat } from '../body'
import { RAVES } from '../content'
import {
  carries,
  flag,
  has,
  later,
  setCondition,
  setFlag,
  toast,
  warnNow,
  withoutTitle,
  type Ctx,
} from '../context'
import { die } from '../endings'
import { clearUrgent, minutesFor, nearestOf, setUrgent } from '../minute'
import { BITE, FEE_MINUTES, FEES } from './constants'
import type { Npc } from '../types'

const SMALL_BITE = "It's a small bite. It feels fine. Everything feels fine."

/** They leave the player alone for a while. Whoever leans in leans back. */
function keepCalm(c: Ctx) {
  const { ship } = c.s
  const npcs = ship.npcs.map((npc): Npc =>
    npc.undead === 'leaning' ? { ...npc, undead: 'roaming' } : npc,
  )
  c.s.ship = { ...ship, npcs }
  setFlag(c, 'calmUntil', c.s.clock + BITE.calms)
}

/** Says who is about to bite. That ends any rest. */
export function leanIn(c: Ctx) {
  const npc = c.s.ship.npcs.find(q => q.undead === 'leaning')
  if (!npc) return
  const said = flag(c, 'raves')
  setFlag(c, 'raves', said + 1)
  const rave = RAVES[said % RAVES.length]!
  warnNow(c, rave.replace('{name}', withoutTitle(npc.name)))
}

/** `how` is what the player is told about it, the first time. */
export function bite(c: Ctx, name: string, how = SMALL_BITE) {
  c.ev.push({ t: 'bitten' })
  keepCalm(c)
  harm(c, BITE.hurts, 'satisfied')
  if (c.s.result) return
  if (carries(c, 'bills')) {
    stat(c, 'money', -FEES.reading)
    warnNow(
      c,
      `Bitten. You quickly read your own bill. There's a $${FEES.reading} reading fee. You're so mad, you're cured.`,
    )
  } else if (c.y.urgent) {
    warnNow(
      c,
      `${name} takes a small bite. It hurts, but you don't have time to turn green right now.`,
    )
  } else startToLikeIt(c, how)
}

/**
 * From now on the player has an hour to pay for something, or a bit more. The
 * way leads to the bar, which has something for people without money, too.
 */
export function startToLikeIt(c: Ctx, how: string) {
  const { npcs, props, width } = c.s.ship
  const bar = [
    ...props.filter(p => p.kind === 'barCounter'),
    ...npcs.filter(npc => npc.id === 'bartender'),
  ]
  const { at, steps } = nearestOf(
    c.s,
    bar.map(({ x, y }) => y * width + x),
  )
  const minutes = Math.max(FEE_MINUTES, 2 * minutesFor(c, steps) + 10)
  setCondition(c, 'bitten', true)
  setUrgent(c, 'fee', 'Pay for something', minutes, at)
  if (flag(c, 'liked')) {
    return warnNow(
      c,
      `Bitten. You feel oddly content. Pay for something within ${minutes} minutes.`,
    )
  }
  setFlag(c, 'liked')
  later(c, {
    text: {
      pages: [
        how,
        "You look at your hand. It's green, and it's giving a thumbs up.",
        `You're starting to like it here. Pay for something, anything, within ${minutes} minutes. The price will snap you out of it.`,
      ],
    },
  })
}

const isPaying = ({ ev }: Ctx) =>
  ev.some(e => e.t === 'stat' && e.stat === 'money' && e.delta < 0)

/** Nobody likes it here while they are paying. Looked at after every action. */
export function payUp(c: Ctx) {
  if (!has(c, 'bitten') || !isPaying(c)) return
  clearUrgent(c)
  setCondition(c, 'bitten', false)
  setFlag(c, 'paidUp')
  keepCalm(c)
  toast(c, "They charge you. It hurts. Good. You're yourself again.")
}

/** The time is up, unless this very action has cost something. */
export function likeItHere(c: Ctx) {
  if (isPaying(c)) return
  setFlag(c, 'likesIt')
  die(c, 'satisfied')
}
