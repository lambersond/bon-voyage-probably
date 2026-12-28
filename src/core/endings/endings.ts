import {
  award,
  carries,
  closeDialogue,
  flag,
  inCabin,
  isOutside,
  moodOf,
  pickFor,
  sysOf,
  type Ctx,
  type Sys,
} from '../context'
import {
  errandsOf,
  FAVOR_POINTS,
  favorsOf,
  isDone,
  isOver,
  pointsFor,
} from '../favors'
import { isBelow } from '../grid'
import { DAY_START, formatClock, MIDNIGHT } from '../time'
import {
  ABANDONED_EPITAPH,
  AWAY_EPITAPHS,
  CABIN_EPITAPHS,
  EPITAPHS,
  OUTBREAK_EPITAPHS,
} from './constants'
import type { DeathCause, GameState, Outcome, RunResult } from '../types'
import type { Epitaph } from './types'

const cap = (n: number, max: number) => Math.min(n, max)

const doneGoals = (s: GameState) => s.goals.filter(g => g.status === 'done')

function endingLine(s: GameState, y: Sys, outcome: Outcome) {
  if (outcome !== 'survived') {
    return {
      label: `Lasted until ${formatClock(s.clock)}`,
      points: Math.floor((s.clock - DAY_START) / 6),
    }
  }
  return y.flags.home
    ? { label: 'In your own cabin by midnight', points: 400 }
    : { label: 'Alive, but not in your cabin', points: 150 }
}

function breakdown(s: GameState, y: Sys, outcome: Outcome) {
  const lived = outcome === 'survived'
  const goals = doneGoals(s)
  const { billed = 0, zombies = 0 } = y.flags
  const favors = favorsOf(s)
  const helped = favors.filter(f => isDone(f)).length
  const errands = errandsOf(s)
  const over = errands.filter(e => isOver(e))
  const lines = [
    endingLine(s, y, outcome),
    {
      label: `Goals finished: ${goals.length} of ${s.goals.length}`,
      points: goals.reduce((sum, g) => sum + g.points, 0),
    },
    {
      label: `Incidents lived through: ${y.seen.length}`,
      points: (lived ? 35 : 15) * y.seen.length,
    },
    {
      label: `People met: ${y.met.length}`,
      points: 8 * y.met.length,
    },
  ]
  if (helped > 0) {
    lines.push({
      label: `Favors done: ${helped} of ${favors.length}`,
      points: FAVOR_POINTS * helped,
    })
  }
  if (over.length > 0) {
    lines.push({
      label: `Errands below deck: ${over.length} of ${errands.length}`,
      points: over.reduce((sum, errand) => sum + pointsFor(errand), 0),
    })
  }
  if (billed > 0) {
    lines.push({
      label: `Happy guests disappointed: ${billed}`,
      points: 10 * billed,
    })
  }
  if (lived) {
    lines.push(
      { label: 'Health left', points: s.stats.health },
      {
        label: 'Money left',
        points: Math.floor(cap(Math.max(0, s.stats.money), 300) / 4),
      },
      { label: 'Suspicion', points: -2 * s.stats.suspicion },
    )
    // What it brings to end an outbreak. No day should be worth more than others.
    if (zombies) lines.push({ label: 'Satisfaction surcharge', points: -200 })
  }
  return lines
}

function resultOf(
  s: GameState,
  y: Sys,
  outcome: Outcome,
  cause: DeathCause | undefined,
  epitaph: string,
): RunResult {
  const lines = breakdown(s, y, outcome)
  const total = lines.reduce((sum, q) => sum + q.points, 0)
  return {
    outcome,
    cause,
    score: Math.max(0, total),
    breakdown: lines,
    goalsDone: doneGoals(s).length,
    epitaph: epitaph
      .replace('{time}', formatClock(s.clock))
      .replace('{ship}', s.ship.name),
  }
}

function finish(
  c: Ctx,
  outcome: Outcome,
  cause: DeathCause | undefined,
  epitaph: string,
) {
  closeDialogue(c)
  c.y.queue = []
  c.y.urgent = undefined
  c.s.urgent = undefined
  c.s.pastime = undefined
  if (outcome === 'survived') awardSurvivor(c)
  else award(c, 'refundDenied')
  c.s.result = resultOf(c.s, c.y, outcome, cause, epitaph)
  c.s.phase = 'ended'
  c.ev.push({ t: 'ended' })
}

export function die(c: Ctx, cause: DeathCause) {
  if (c.s.result) return
  c.s.stats.health = 0
  finish(c, 'died', cause, lastLine(c, EPITAPHS[cause]))
}

/** One of those that are true. */
function lastLine(c: Ctx, lines: readonly Epitaph[]) {
  const mood = moodOf(c)
  return pickFor(
    c,
    lines.flatMap(line => {
      if (typeof line === 'string') return line
      return line.when(mood) ? line.text : []
    }),
  )
}

/** What is said about a night depends on where it is spent. */
function nightLines(c: Ctx): readonly Epitaph[] {
  if (flag(c, 'zombies')) return OUTBREAK_EPITAPHS
  if (inCabin(c)) return CABIN_EPITAPHS
  if (isBelow(c.s.ship, c.s.player)) return AWAY_EPITAPHS.below
  return isOutside(c) ? AWAY_EPITAPHS.outside : AWAY_EPITAPHS.indoors
}

/** Bedtime or midnight, whichever comes first. */
export function endDay(c: Ctx) {
  if (c.s.result) return
  const isHome = inCabin(c)
  const isLate = c.s.clock >= MIDNIGHT
  if (isLate && !isHome && c.s.stats.suspicion >= 50) {
    return die(c, 'murderedByCrew')
  }
  if (isHome) c.y.flags.home = 1
  finish(c, 'survived', undefined, lastLine(c, nightLines(c)))
}

function awardSurvivor(c: Ctx) {
  const { s, y } = c
  const done = doneGoals(s).length
  if (y.flags.home) award(c, 'survivor')
  if (done >= 4) award(c, 'activities')
  if (done >= 5) award(c, 'overbooked')
  if (favorsOf(s).every(f => isDone(f))) award(c, 'intern')
  if (flag(c, 'washes') >= 5 && !flag(c, 'infected')) award(c, 'soap')
  if (!flag(c, 'wasDry')) award(c, 'moist')
  if (s.stats.suspicion === 0) award(c, 'model')
  if (s.stats.money <= 0) award(c, 'broke')
  if (y.seen.length >= 8) award(c, 'eventful')
  if (flag(c, 'steered')) award(c, 'helm')
  if (carries(c, 'names')) award(c, 'witness')
  if (flag(c, 'paidUp')) award(c, 'retail')
  if (errandsOf(s).every(e => isOver(e))) award(c, 'employee')
  if (flag(c, 'opened') >= 3) award(c, 'fork')
  if (flag(c, 'pockets') >= 3 && !flag(c, 'caught')) award(c, 'pockets')
  if (flag(c, 'tasted')) award(c, 'clean')
}

/** The result of a run the player walked away from. */
export function abandonRun(s: GameState): RunResult {
  return (
    s.result ?? resultOf(s, sysOf(s), 'abandoned', undefined, ABANDONED_EPITAPH)
  )
}
