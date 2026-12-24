import { CLEAN_MINUTES, LOW_HEALTH } from './constants'
import {
  flag,
  has,
  later,
  roll,
  setFlag,
  toast,
  warn,
  type Ctx,
} from './context'
import { die } from './endings'
import type { DeathCause, Stats } from './types'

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
  if (crossed(80)) toast(c, 'The crew stops talking when you walk by.')
  else if (crossed(60)) later(c, { scene: { id: 'file', arg: '' } })
  else if (crossed(35)) toast(c, 'A steward writes something down. Near you.')
}

/** Take health away. The cause is what goes on the certificate. */
export function harm(c: Ctx, amount: number, cause: DeathCause) {
  const before = c.s.stats.health
  stat(c, 'health', -amount)
  if (before > LOW_HEALTH && c.s.stats.health <= LOW_HEALTH) {
    warn(c, 'You feel dreadful. Rest, or see the medic.')
  }
  if (c.s.stats.health <= 0) die(c, cause)
}

/** Contact with germs, in percent. Freshly washed hands stop most of it. */
export function expose(c: Ctx, percent: number) {
  const { y } = c
  if (y.noroDone || y.noroAt > 0) return
  const washed = y.cleanUntil > c.s.clock
  const before = y.germs
  y.germs += washed ? Math.floor(percent * 2) : percent * 10
  if (y.germs >= 1000) {
    y.noroAt = c.s.clock + roll(c, 40, 80)
    toast(c, 'You touch your face. You regret it at once.')
  } else if (before < 500 && y.germs >= 500) {
    toast(c, 'Your hands feel busy. Find soap.')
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
