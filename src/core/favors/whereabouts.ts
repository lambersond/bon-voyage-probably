import { withoutTitle } from '../context'
import { deckAt, DRY, lookup, roomAt, roomsBeside } from '../grid'
import type { GameState, Npc, Room, RoomKind, Ship } from '../types'

export const roomOf = ({ rooms }: Ship, id: string) =>
  rooms.find(r => r.id === id)!

/** Where that is, for rooms without a proper name. */
const PLACES: Partial<Record<RoomKind, string>> = {
  playerCabin: 'in your cabin',
  corridor: 'in the corridor',
  outerDeck: 'on the open deck',
}

/** Rooms that somebody is in, and not at. */
const INSIDE: ReadonlySet<RoomKind> = new Set([
  'cabin',
  'restroom',
  'bunks',
  'stores',
  'laundry',
  'engine',
  'boilers',
  'control',
  'workshop',
])

/** The deck, for whoever is on another one. */
function deckOf({ player, ship }: GameState, room: Room) {
  const { number } = deckAt(ship, room)
  return number === deckAt(ship, player).number ? '' : `, deck ${number}`
}

export function placeOf(s: GameState, room: Room) {
  const { kind, name } = room
  const place = PLACES[kind] ?? `${INSIDE.has(kind) ? 'in' : 'at'} ${name}`
  return place + deckOf(s, room)
}

/**
 * Where somebody is. Guests do not always stay where they belong, and may
 * stand in a door, which is in no room.
 */
export function placeOfNpc(s: GameState, { x, y, roomId }: Npc) {
  const { ship } = s
  const room =
    roomAt(ship, x, y) ?? roomsBeside(ship, x, y)[0] ?? roomOf(ship, roomId)
  return placeOf(s, room)
}

export const nameOf = ({ name }: Npc) =>
  withoutTitle(name).replace(/^Your/, 'your')

/** Who it is, and where. */
export const whereIs = (s: GameState, npc: Npc) =>
  `${nameOf(npc)}, ${placeOfNpc(s, npc)}`

/** Where there is room to stand in a room. */
function floorOf(ship: Ship, roomId: string) {
  const { room, walk } = lookup(ship)
  return [...room].flatMap((n, i) =>
    ship.rooms[n - 1]?.id === roomId && walk[i] === DRY ? [i] : [],
  )
}

/** To the room where something lies. The last few steps are the search. */
export function searchIn({ player, ship }: GameState, roomId: string) {
  const isThere = roomAt(ship, player.x, player.y)?.id === roomId
  return isThere ? [] : floorOf(ship, roomId)
}
