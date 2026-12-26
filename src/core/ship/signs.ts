import { CREW_ROOMS } from '../constants'
import { doorsOf } from '../grid'
import { makeRng } from '../rng'
import type { Room, Ship } from '../types'

/** How many rooms of the crew are off limits up there, in percent. */
const RARELY = 2

/** Only where a crew room is off limits. Everywhere else it is an office. */
const nameOf = ({ kind, name }: Room) => (kind === 'crew' ? 'Crew Only' : name)

/**
 * On their own decks, guests may go nearly everywhere. The few doors that say
 * otherwise have random draws of their own.
 */
export function signRooms(ship: Ship): Ship {
  const r = makeRng(`${ship.seed}|signs`)
  const rooms = ship.rooms.map(room =>
    CREW_ROOMS.has(room.kind) && r.chance(RARELY)
      ? { ...room, name: nameOf(room), isOffLimits: true }
      : room,
  )
  const welcome = doorsOf(
    { ...ship, rooms },
    room => CREW_ROOMS.has(room.kind) && !room.isOffLimits,
  )
  const tiles = ship.tiles.map((tile, i) => (welcome.has(i) ? 'door' : tile))
  return { ...ship, rooms, tiles }
}
