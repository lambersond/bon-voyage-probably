import { expose } from '../body'
import { LINES } from '../content'
import { flag, moodOf, open, type Ctx } from '../context'
import { countPeople } from '../goals'
import { minute } from '../minute'
import { hash } from '../rng'
import { isZombie } from '../undead'
import { meet } from '../zombies'
import type { Npc } from '../types'

export function talk(c: Ctx, npc: Npc) {
  if (isZombie(npc)) return meet(c, npc)
  minute(c)
  if (c.s.result) return
  c.ev.push({ t: 'spoke', npcId: npc.id })
  countPeople(c, npc.id)
  if (npc.id === 'mate' && flag(c, 'mateSick')) expose(c, 15)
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
