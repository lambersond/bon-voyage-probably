import {
  flag,
  inEarshot,
  part,
  setFlag,
  shortName,
  sysOf,
  toast,
  type Ctx,
  type Favor,
} from '../context'
import { ITEMS } from '../items'
import { DAY_START } from '../time'
import { isZombie } from '../undead'
import { BROKEN, GIFTS, LOST } from './constants'
import type { GameState, ItemId, Npc, Prop, Room } from '../types'

export const favorsOf = (s: GameState) => sysOf(s).favors

export const isDone = ({ wants }: Favor) => wants.length === 0

export function isGoodFor(item: ItemId, { wants }: Favor) {
  const { quality } = ITEMS[item]
  return quality !== undefined && wants.includes(quality)
}

/** Whether a thing on the floor belongs to whoever sleeps there. */
export const isSomebodys = ({ ship }: GameState, { roomId }: Prop) =>
  ship.rooms.find(r => r.id === roomId)?.kind === 'cabin'

/** Whether this is what was lost, and not only something that does the same. */
export const isTheirs = (item: ItemId, favorId: string) =>
  LOST[favorId]?.item === item

/** What is in the bag that would do. What was really lost comes first. */
export const fitting = ({ bag }: GameState, favor: Favor) =>
  bag
    .filter(item => isGoodFor(item, favor))
    .toSorted(
      (a, b) => Number(isTheirs(b, favor.id)) - Number(isTheirs(a, favor.id)),
    )

/** Who asks for it. Nobody does for something that is out of order. */
const wishOf = (id: string) => GIFTS[id] ?? LOST[id]

export const labelOf = (id: string) => (wishOf(id) ?? BROKEN[id]!).label

/** What the notice boards say about it. Gifts are nobody's business. */
export const noticeOf = ({ id }: Favor) => (LOST[id] ?? BROKEN[id])?.notice

/** What somebody still wants. */
export const wantedBy = (s: GameState, npcId: string) =>
  favorsOf(s).find(f => !isDone(f) && wishOf(f.id)?.owner === npcId)

/** What the player could give to somebody. */
export function giftsFor(s: GameState, npcId: string): ItemId[] {
  const favor = wantedBy(s, npcId)
  return favor ? fitting(s, favor) : []
}

/** What to give to a zombie. Not while there is a bill for them, which is free. */
export const cureFor = (s: GameState, npcId: string) =>
  s.bag.includes('bills') ? undefined : giftsFor(s, npcId)[0]

/** Whether somebody has something to ask, or waits for what is in the bag. */
export function wishSign(s: GameState, npc: Npc) {
  const favor = wantedBy(s, npc.id)
  if (!favor) return
  if (fitting(s, favor).length > 0) return 'waits'
  return favor.isKnown || isZombie(npc) ? undefined : 'asks'
}

/** What is on the list that something in the bag would do for. */
export const purposesOf = (s: GameState, item: ItemId): string[] =>
  favorsOf(s)
    .filter(f => f.isKnown && isGoodFor(item, f))
    .map(f => labelOf(f.id))

/** What is out of order, and what it needs. There is one on every ship. */
export const repairOf = (s: GameState) => favorsOf(s).find(f => BROKEN[f.id])!

/** What somebody has lost whose cabin this is, if the bag has the keys to it. */
export const keysTo = (s: GameState, room: Room) =>
  s.bag.some(item => ITEMS[item].quality === 'key')
    ? favorsOf(s).find(f => f.cabinId === room.id)
    : undefined

/** What the bag says about something in it. */
export function noteOf(s: GameState, item: ItemId) {
  const lost = favorsOf(s).find(f => f.cabinId)
  const cabin = s.ship.rooms.find(r => r.id === lost?.cabinId)
  return ITEMS[item].note.replace('{cabin}', cabin?.name ?? 'nothing')
}

function change(c: Ctx, id: string, changes: Partial<Favor>) {
  c.y.favors = c.y.favors.map(f => (f.id === id ? { ...f, ...changes } : f))
}

/** Puts it on the list, for whoever did not know of it. */
export function hear(c: Ctx, { id, isKnown }: Favor) {
  if (isKnown) return
  change(c, id, { isKnown: true })
  toast(c, `New on your list: ${labelOf(id)}.`)
}

/** Uses up something that is wanted. Says whether that was all. */
export function satisfy(c: Ctx, { id, wants }: Favor, item: ItemId) {
  const left = wants.filter(quality => quality !== ITEMS[item].quality)
  part(c, item)
  change(c, id, { wants: left, isKnown: true })
  if (left.length > 0) return false
  setFlag(c, `done:${id}`)
  toast(c, `Done: ${labelOf(id)}`)
  return true
}

/** Whoever wants something says so to whoever comes by. Once, and not at once. */
export function callOut(c: Ctx) {
  if (c.y.urgent || c.s.clock === DAY_START) return
  for (const { id, isKnown } of favorsOf(c.s)) {
    const wish = wishOf(id)
    if (isKnown || !wish || flag(c, `called:${id}`)) continue
    if (!inEarshot(c, wish.owner)) continue
    setFlag(c, `called:${id}`)
    toast(c, `${shortName(c, wish.owner)}: "${wish.call}"`)
  }
}
