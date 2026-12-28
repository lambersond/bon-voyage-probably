import { isOpenAir, roomAt, roomKindAt, STEP } from '../grid'
import { zombiesOf } from '../undead'
import type { Mood } from '../content'
import type { ConditionId, GameState, ItemId, Spot } from '../types'
import type { Ctx, Sys } from './types'

export const sysOf = (s: GameState) => s.sys as Sys

export const flag = (c: Ctx, name: string) => c.y.flags[name] ?? 0

export const has = (c: Ctx, id: ConditionId) => c.s.conditions.includes(id)

export const carries = (c: Ctx, id: ItemId) => c.s.bag.includes(id)

export const isIll = ({ conditions }: GameState) =>
  conditions.includes('norovirus') || conditions.includes('foodPoisoning')

export const hereKind = (c: Ctx) =>
  roomKindAt(c.s.ship, c.s.player.x, c.s.player.y)

/** The tile in front of the player. */
export function ahead({ s }: Ctx): Spot {
  const { x, y, facing } = s.player
  const [dx, dy] = STEP[facing]
  return { x: x + dx, y: y + dy }
}

export const isOutside = (c: Ctx) =>
  isOpenAir(c.s.ship, c.s.player.x, c.s.player.y)

export const inCabin = (c: Ctx) => hereKind(c) === 'playerCabin'

export const npcName = (c: Ctx, id: string) =>
  c.s.ship.npcs.find(n => n.id === id)?.name ?? 'Nobody'

/** The name without a title after a comma, to use inside a sentence. */
export const withoutTitle = (name: string) => name.replace(/,.*/, '')

export const shortName = (c: Ctx, id: string) => withoutTitle(npcName(c, id))

/** Close enough to talk to, with no wall between. In steps, both ways added. */
const EARSHOT = 5

/** Whether the player can see this person, where they belong, and hear them. */
export function inEarshot(c: Ctx, npcId: string) {
  const { player, ship } = c.s
  const npc = ship.npcs.find(n => n.id === npcId)
  if (!npc || npc.home) return false
  const steps = Math.abs(npc.x - player.x) + Math.abs(npc.y - player.y)
  if (steps > EARSHOT) return false
  if (isOpenAir(ship, npc.x, npc.y)) return isOutside(c)
  return roomAt(ship, npc.x, npc.y) === roomAt(ship, player.x, player.y)
}

export const roomName = (c: Ctx, kind: string) =>
  c.s.ship.rooms.find(r => r.kind === kind)?.name ?? 'somewhere'

export function moodOf(c: Ctx): Mood {
  const { s, y } = c
  return {
    clock: s.clock,
    outbreak: s.outbreak,
    suspicion: s.stats.suspicion,
    health: s.stats.health,
    dark: has(c, 'dark'),
    sick: isIll(s),
    bitten: has(c, 'bitten'),
    zombies: zombiesOf(s.ship).length,
    seen: id => y.seen.includes(id),
    afterWave: y.seen.includes('rogueWave') && y.urgent?.kind !== 'wave',
    due: id => y.sched.some(q => q.id === id && q.to > s.clock),
    flag: name => (y.flags[name] ?? 0) > 0,
    carries: id => s.bag.includes(id),
  }
}
