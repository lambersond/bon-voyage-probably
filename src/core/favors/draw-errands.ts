import { deckAt, depthOf } from '../grid'
import { makeRng, type Rng } from '../rng'
import { FIRST_ERRANDS } from './constants'
import { ownerOf } from './errands'
import { ERRANDS_ABOVE } from './errands-above'
import { ERRANDS_BELOW } from './errands-below'
import { wishOf } from './favors'
import type { Errand, Favor } from '../context'
import type { Prop, Room, Ship } from '../types'
import type { ErrandDef } from './types'

const roomOf = ({ rooms }: Ship, { roomId }: Prop) =>
  rooms.find(r => r.id === roomId)!

/** All the things that it could be about. */
const thingsFor = (ship: Ship, { deck, thing }: ErrandDef): Prop[] =>
  ship.props.filter(
    prop =>
      prop.kind === thing?.prop &&
      roomOf(ship, prop).kind === thing.room &&
      deckAt(ship, prop).number === deck,
  )

/** Whether everybody and everything that it takes is aboard. */
const isPossible = (ship: Ship, def: ErrandDef) =>
  def.steps.every(({ npc }) => !npc || ship.npcs.some(n => n.id === npc)) &&
  (!def.thing || thingsFor(ship, def).length > 0)

/** One of them. Nobody asks for two things, if it can be helped. */
function drawOne(
  r: Rng,
  ship: Ship,
  table: Record<string, ErrandDef>,
  busy: ReadonlySet<string>,
) {
  const rows = Object.entries(table).filter(([, def]) => isPossible(ship, def))
  const free = rows.filter(([, def]) => !busy.has(ownerOf(def)))
  return r.pick(free.length > 0 ? free : rows)
}

/** Those that lead to one deck. */
const leadingTo = (table: Record<string, ErrandDef>, number: number) =>
  Object.fromEntries(
    Object.entries(table).filter(([, { deck }]) => deck === number),
  )

/** One for each of the crew's decks. Exactly one of them begins upstairs. */
function drawRows(r: Rng, ship: Ship, favors: readonly Favor[]) {
  const busy = new Set(favors.flatMap(({ id }) => wishOf(id)?.owner ?? []))
  const first = r.pick(FIRST_ERRANDS)
  const rows = [drawOne(r, ship, leadingTo(ERRANDS_ABOVE, first), busy)]
  for (const deck of ship.decks) {
    if (depthOf(deck) === 0 || deck.number === first) continue
    const owners = new Set(rows.map(([, def]) => ownerOf(def)))
    const table = leadingTo(ERRANDS_BELOW, deck.number)
    rows.push(drawOne(r, ship, table, owners))
  }
  return rows
}

/**
 * The thing that it is about, best behind a door that is as it should be.
 * Nobody is sent to break in where somebody is.
 */
function drawThing(r: Rng, ship: Ship, def: ErrandDef): Prop | undefined {
  if (!def.thing) return undefined
  const { isLocked = false } = def.thing
  const things = thingsFor(ship, def).filter(
    ({ roomId }) => !isLocked || !ship.npcs.some(n => n.roomId === roomId),
  )
  const fitting = things.filter(
    prop => (roomOf(ship, prop).locked ?? false) === isLocked,
  )
  return r.pick(fitting.length > 0 ? fitting : things)
}

/** Nobody who has a part in it waits behind a locked door, and nothing does. */
function roomsFor(ship: Ship, { steps, thing }: ErrandDef, at?: Prop): Room[] {
  const people = ship.npcs.filter(n => steps.some(({ npc }) => npc === n.id))
  return ship.rooms.map(room => {
    if (thing && room.id === at?.roomId) {
      const { isLocked = false, name = room.name } = thing
      return { ...room, name, locked: isLocked }
    }
    return room.locked && people.some(n => n.roomId === room.id)
      ? { ...room, locked: false }
      : room
  })
}

/** Three errands for the day, and the ship with all their doors as they are. */
export function drawErrands(
  seed: string,
  ship: Ship,
  favors: readonly Favor[],
) {
  const r = makeRng(`${seed}|errands`)
  const errands: Errand[] = []
  for (const [id, def] of drawRows(r, ship, favors)) {
    const thing = drawThing(r, ship, def)
    ship = { ...ship, rooms: roomsFor(ship, def, thing) }
    errands.push({
      id,
      step: 0,
      isKnown: false,
      ...(thing && { propId: thing.id }),
    })
  }
  return { errands, ship }
}
