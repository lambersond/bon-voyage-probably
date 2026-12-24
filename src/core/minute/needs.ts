import { feelDreadful, harm } from '../body'
import {
  LOW_HEALTH,
  MINUTES_TO_HEAL,
  NOROVIRUS_HURTS,
  WATER,
} from '../constants'
import { has, isOutside, setFlag, warn, type Ctx } from '../context'
import { isSunny } from '../time'
import type { DeathCause } from '../types'

/** Thirst, and what illness and a dry mouth do to the body in a minute. */
export function needs(c: Ctx) {
  const { stats } = c.s
  const sick = has(c, 'norovirus')
  drain(c, thirst(c))
  if (stats.hydration <= 0) bleed(c, 12, whyDry(c))
  else if (stats.hydration < WATER.harms) bleed(c, 3, whyDry(c))
  if (sick) bleed(c, 10 / NOROVIRUS_HURTS, 'norovirus')
  if (c.s.result) return
  const ill = sick || has(c, 'foodPoisoning')
  if (!ill && stats.hydration >= WATER.heals) mend(c)
}

/** Water lost in a minute, in tenths. */
function thirst(c: Ctx): number {
  let tenths = 2
  if (isSunny(c.s.clock) && isOutside(c)) tenths += 2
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
    if (before === WATER.low) warn(c, 'Your mouth is a carpet. Find water.')
    if (before === WATER.harms) {
      warn(c, 'You are very dry. Drink something now.')
    }
    if (before === 1) warn(c, 'You have run out of water. You are fading.')
  }
  if (s.stats.hydration < WATER.heals) setFlag(c, 'wasDry')
}

function bleed(c: Ctx, tenths: number, cause: DeathCause) {
  const { s, y } = c
  y.hurt += tenths
  while (y.hurt >= 10 && !s.result) {
    y.hurt -= 10
    s.stats.health--
    if (s.stats.health === LOW_HEALTH) feelDreadful(c)
    if (s.stats.health <= 0) harm(c, 1, cause)
  }
}

/** Health comes back by itself, and faster at rest. */
function mend(c: Ctx) {
  const { awake, resting } = MINUTES_TO_HEAL
  c.y.heal += c.s.pastime ? awake / resting : 1
  if (c.y.heal < awake) return
  c.y.heal = 0
  if (c.s.stats.health < 100) c.s.stats.health++
}
