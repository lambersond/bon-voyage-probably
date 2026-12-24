import { harm } from '../body'
import { has, isOutside, setFlag, toast, type Ctx } from '../context'
import { timeAt } from '../time'
import type { DeathCause } from '../types'

/** Thirst, and what illness and a dry mouth do to the body in a minute. */
export function needs(c: Ctx) {
  const { stats, conditions } = c.s
  const sick = has(c, 'norovirus')
  drain(c, thirst(c))
  if (stats.hydration <= 0) bleed(c, 12, whyDry(c))
  else if (stats.hydration < 15) bleed(c, 3, whyDry(c))
  if (sick) bleed(c, 2, 'norovirus')
  if (c.s.result) return
  if (conditions.length === 0 && stats.hydration >= 50) mend(c)
}

/** Water lost in a minute, in tenths. */
function thirst(c: Ctx): number {
  const { clock } = c.s
  const sunny = clock > timeAt(11) && clock < timeAt(16)
  let tenths = 2
  if (sunny && isOutside(c)) tenths += 2
  if (has(c, 'norovirus')) tenths += 3
  if (has(c, 'foodPoisoning')) tenths += 2
  return tenths
}

/** Being dry is what kills, but the certificate names what made you dry. */
function whyDry(c: Ctx): DeathCause {
  if (has(c, 'norovirus')) return 'norovirus'
  return has(c, 'foodPoisoning') ? 'foodPoisoning' : 'dehydration'
}

function drain(c: Ctx, tenths: number) {
  const { s, y } = c
  y.thirst += tenths
  while (y.thirst >= 10) {
    y.thirst -= 10
    const before = s.stats.hydration
    if (before <= 0) continue
    s.stats.hydration = before - 1
    if (before === 30) toast(c, 'Your mouth is a carpet. Find water.')
    if (before === 15) toast(c, 'You are very dry. Drink something now.')
    if (before === 1) toast(c, 'You have run out of water. You are fading.')
  }
  if (s.stats.hydration < 50) setFlag(c, 'wasDry')
}

function bleed(c: Ctx, tenths: number, cause: DeathCause) {
  const { s, y } = c
  y.hurt += tenths
  while (y.hurt >= 10 && !s.result) {
    y.hurt -= 10
    s.stats.health--
    if (s.stats.health === 25) {
      toast(c, 'You feel dreadful. Rest, or see the medic.')
    }
    if (s.stats.health <= 0) harm(c, 1, cause)
  }
}

function mend(c: Ctx) {
  c.y.heal++
  if (c.y.heal < 15) return
  c.y.heal = 0
  if (c.s.stats.health < 100) c.s.stats.health++
}
