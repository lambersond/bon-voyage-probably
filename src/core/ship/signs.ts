import { CREW_ROOMS } from '../constants'
import { doorsOf } from '../grid'
import { makeRng } from '../rng'
import type { Room, Ship } from '../types'

/** On so many ships in a hundred, the office is the one that means it. */
const HEAD_OFFICE = 4

const asHeadOffice = (room: Room): Room => ({
  ...room,
  name: 'Head Office',
  isOffLimits: true,
  locked: true,
})

/**
 * On their own decks, guests may go nearly everywhere. The one door that says
 * otherwise has a random draw of its own.
 */
export function signRooms(ship: Ship): Ship {
  const isHere = makeRng(`${ship.seed}|signs`).chance(HEAD_OFFICE)
  const rooms = ship.rooms.map(room =>
    isHere && room.kind === 'crew' ? asHeadOffice(room) : room,
  )
  const welcome = doorsOf(
    { ...ship, rooms },
    room => CREW_ROOMS.has(room.kind) && !room.isOffLimits,
  )
  const tiles = ship.tiles.map((tile, i) => (welcome.has(i) ? 'door' : tile))
  return { ...ship, rooms, tiles }
}
