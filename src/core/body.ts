import { CLEAN_MINUTES, LOW_HEALTH, WATER } from './constants'
import {
  flag,
  has,
  isIll,
  later,
  roll,
  setFlag,
  toast,
  warn,
  type Ctx,
} from './context'
import { die } from './endings'
import type { DeathCause, GameState, Stats } from './types'

export function stat(c: Ctx, key: keyof Stats, delta: number) {
  if (c.s.result) return
  const before = c.s.stats[key]
  const raw = before + delta
  const after = key === 'money' ? raw : Math.max(0, Math.min(100, raw))
  if (after === before) return
  c.s.stats[key] = after
  c.ev.push({ t: 'stat', stat: key, delta: after - before })
  if (key === 'suspicion') watchSuspicion(c, before, after)
}

function watchSuspicion(c: Ctx, before: number, after: number) {
  const crossed = (n: number) => before < n && after >= n
  if (crossed(60)) {
    // Guest Relations bring a form. A countdown leaves no time for that.
    if (c.y.urgent) setFlag(c, 'file')
    else if (!flag(c, 'file')) later(c, { scene: { id: 'file', arg: '' } })
  }
  if (crossed(80)) warn(c, 'The crew stops talking when you walk by.')
  else if (crossed(35))
    warn(c, "Somebody from the crew writes something down. It's about you.")
}

/** Whether health comes back by itself. */
export const canHeal = (s: GameState) =>
  !isIll(s) && s.stats.hydration >= WATER.heals

/** Whoever feels like this is mostly too dry or too ill to heal at rest. */
export const feelDreadful = (c: Ctx) =>
  warn(c, 'You feel terrible. Drink something, then see the doctor.')

/** Take health away. The cause is what goes on the certificate. */
export function harm(c: Ctx, amount: number, cause: DeathCause) {
  const before = c.s.stats.health
  stat(c, 'health', -amount)
  if (before > LOW_HEALTH && c.s.stats.health <= LOW_HEALTH) feelDreadful(c)
  if (c.s.stats.health <= 0) die(c, cause)
}

/** Contact with germs, in percent. */
export const expose = (c: Ctx, percent: number) => pickUpGerms(c, percent * 10)

/** At 1000 they make the player ill. Washed hands stop most of them. */
export function pickUpGerms(c: Ctx, germs: number) {
  const { y } = c
  if (y.noroDone || y.noroAt > 0) return
  const washed = y.cleanUntil > c.s.clock
  const before = y.germs
  y.germs += washed ? Math.floor(germs / 5) : germs
  if (y.germs >= 1000) {
    y.noroAt = c.s.clock + roll(c, 40, 80)
    toast(
      c,
      "You touch your face with your dirty hands. You'll regret it in about an hour.",
    )
  } else if (before < 500 && y.germs >= 500) {
    toast(
      c,
      'There are more germs on your hands now than guests on this ship. Find soap.',
    )
  }
}

export function washHands(c: Ctx) {
  c.y.germs = Math.floor(c.y.germs / 5)
  c.y.cleanUntil = c.s.clock + CLEAN_MINUTES
  setFlag(c, 'washes', flag(c, 'washes') + 1)
}

/** Food poisoning is one burst, some time after the meal. */
export function poison(c: Ctx, minutes: number) {
  if (c.y.foodAt > 0 || has(c, 'foodPoisoning')) return
  c.y.foodAt = c.s.clock + minutes
}
