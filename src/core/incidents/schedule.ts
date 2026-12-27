import { flag, open, setFlag, type Ctx, type Scheduled } from '../context'
import { isBelow } from '../grid'
import { makeRng, type Rng } from '../rng'
import { INCIDENTS, ruleOf } from './incidents'
import type { IncidentId } from '../types'

/** In how many of a hundred voyages the guests go back for the shrimp. */
const OUTBREAKS = 35

/** Eight or nine for the day, always with some large and serious water. */
export function drawIncidents(r: Rng): Scheduled[] {
  const picked = new Set<IncidentId>([r.chance(50) ? 'iceberg' : 'rogueWave'])
  const total = r.int(8, 9)
  for (const { id } of r.shuffle(INCIDENTS)) {
    if (picked.size >= total) break
    picked.add(id)
  }
  return INCIDENTS.filter(q => picked.has(q.id)).map(({ id, rule }) => ({
    id,
    from: r.int(rule.from[0], rule.from[1]),
    to: rule.to,
  }))
}

/**
 * Some days have an outbreak on top. It is drawn apart, so that the rest of
 * the day stays as it is. Then the shrimp is out all morning, for anyone who
 * would rather prevent it.
 */
export function withOutbreak(day: Scheduled[], seed: string): Scheduled[] {
  const r = makeRng(`${seed}|outbreak`)
  if (!r.chance(OUTBREAKS)) return day
  const outbreak = ruleOf('zombies')
  const shrimp = ruleOf('dodgyShrimp')
  return [
    {
      id: 'zombies',
      from: r.int(outbreak.from[0], outbreak.from[1]),
      to: outbreak.to,
    },
    { id: 'dodgyShrimp', from: shrimp.from[0], to: shrimp.to },
    ...day.filter(q => q.id !== 'dodgyShrimp'),
  ]
}

function trigger(c: Ctx, id: IncidentId) {
  c.y.sched = c.y.sched.filter(q => q.id !== id)
  c.y.lastIncident = c.s.clock
  ruleOf(id).setup?.(c)
  if (!c.y.seen.includes(id)) c.y.seen = [...c.y.seen, id]
  c.ev.push({ t: 'incident', id })
  open(c, id)
}

/** Starts at most one incident. Called when the player is free to act. */
export function checkIncidents(c: Ctx) {
  const { s, y } = c
  if (y.urgent) return
  if (s.stats.suspicion >= 100) return open(c, 'laundry')
  if (flag(c, 'file')) {
    setFlag(c, 'file', 0)
    if (s.stats.suspicion >= 60) return open(c, 'file')
  }
  if (y.dashAt > 0 && s.clock >= y.dashAt) {
    y.dashAt = 0
    return trigger(c, 'toiletDash')
  }
  // Nobody comes looking for a guest where there should be none.
  const follow = isBelow(s.ship, s.player)
    ? undefined
    : y.followUps.find(q => q.at <= s.clock)
  if (follow && y.dashAt === 0) {
    y.followUps = y.followUps.filter(q => q !== follow)
    return open(c, follow.id)
  }
  if (s.clock - y.lastIncident < 30) return
  for (const q of y.sched) {
    if (s.clock < q.from || s.clock > q.to) continue
    if (ruleOf(q.id).ready(c)) return trigger(c, q.id)
  }
}
