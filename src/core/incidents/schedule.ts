import { open, type Ctx, type Scheduled } from '../context'
import { INCIDENTS } from './incidents'
import type { Rng } from '../rng'
import type { IncidentId } from '../types'

const ruleOf = (id: IncidentId) => INCIDENTS.find(q => q.id === id)!.rule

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
  if (s.stats.suspicion >= 100) return open(c, 'laundry')
  if (y.urgent) return
  if (y.dashAt > 0 && s.clock >= y.dashAt) {
    y.dashAt = 0
    return trigger(c, 'toiletDash')
  }
  const follow = y.followUps.find(q => q.at <= s.clock)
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
