import { expose } from '../body'
import { LINES } from '../content'
import { flag, moodOf, open, setFlag, type Ctx } from '../context'
import { cureFor, errandsWith, giftsFor, hear, wantedBy } from '../favors'
import { countPeople } from '../goals'
import { minute } from '../minute'
import { hash } from '../rng'
import { isZombie } from '../undead'
import { meet } from '../zombies'
import { wakeWith } from './favors'
import type { Npc } from '../types'

/** A minute next to somebody. False if there is no player left after it. */
export function comeClose(c: Ctx, { id }: Npc) {
  minute(c)
  if (c.s.result) return false
  if (id === 'mate' && flag(c, 'mateSick')) expose(c, 15)
  return true
}

export function talk(c: Ctx, npc: Npc) {
  if (isZombie(npc)) {
    const cure = cureFor(c.s, npc.id)
    return cure ? wakeWith(c, npc, cure) : meet(c, npc)
  }
  if (!comeClose(c, npc)) return
  c.ev.push({ t: 'spoke', npcId: npc.id })
  countPeople(c, npc.id)
  const favor = wantedBy(c.s, npc.id)
  const isWaiting = giftsFor(c.s, npc.id).length > 0
  if (favor && (isWaiting || !flag(c, `asked:${favor.id}`))) {
    open(c, 'npc', `${npc.id}:wish`)
    setFlag(c, `asked:${favor.id}`)
    return hear(c, favor)
  }
  const errand = errandsWith(c.s, npc.id).find(
    ({ id, step }) => step > 0 || !flag(c, `asked:${id}`),
  )
  if (errand) {
    open(c, 'errand', errand.id)
    setFlag(c, `asked:${errand.id}`)
    return hear(c, errand)
  }
  const line = nextLine(c, npc.id)
  open(c, 'npc', `${npc.id}:${line}`)
}

/** Topical lines first, then small talk, then all over again. */
function nextLine(c: Ctx, id: string): number {
  const lines = LINES[id] ?? []
  const heard = c.y.heard[id] ?? []
  const mood = moodOf(c)
  const fits = lines
    .map((line, i) => ({ line, i }))
    .filter(q => !q.line.when || q.line.when(mood))
  const topical = fits.filter(q => q.line.when && !heard.includes(q.i))
  const small = fits.filter(q => !q.line.when && !heard.includes(q.i))
  const fresh = topical.length > 0 ? topical : small
  const pool = fresh.length > 0 ? fresh : fits
  const start = hash(`${c.s.seed}|${id}`) % Math.max(1, pool.length)
  const chosen = pool[start]?.i ?? 0
  const rest = fresh.length > 0 ? heard : []
  c.y.heard = { ...c.y.heard, [id]: [...rest, chosen] }
  return chosen
}
