import { CREW_ONLY } from '../constants'
import { sysOf } from '../context'
import { defOf, type GoalDef } from '../goals'
import { lookup, tileAt } from '../grid'
import { nearestOf } from '../minute'
import { isZombie, zombiesOf } from '../undead'
import type { GameState, Spot } from '../types'

/** Where to go for an open goal. Nowhere for a player who is at it already. */
export function goalPlace(s: GameState, id: string): Spot | undefined {
  const { goals, pastime, player, ship } = s
  const goal = defOf(id)
  const isOpen = goals.some(g => g.id === id && g.status === 'open')
  const isResting = pastime !== undefined && pastime.id === goal.pastime?.id
  const isThere = tileAt(ship, player.x, player.y) === goal.at
  if (!isOpen || isResting || isThere) return
  const { at, steps } = nearestOf(s, placesFor(s, goal))
  if (steps < 0) return
  return { x: at % ship.width, y: Math.floor(at / ship.width) }
}

/** The tiles to walk up to for a goal, in reach or not. */
function placesFor(s: GameState, { id, at, offer, room }: GoalDef): number[] {
  const { npcs, props, rooms, tiles, width } = s.ship
  const tileOf = ({ x, y }: Spot) => y * width + x
  const things = (kind: string) => props.filter(p => p.kind === kind)
  const roomOf = (thing: { roomId: string }) =>
    rooms.find(r => r.id === thing.roomId)!

  if (id === 'bills' && s.conditions.includes('bills')) {
    return zombiesOf(s.ship).map(n => tileOf(n))
  }
  if (at) {
    // Nobody can walk where something or someone stands. A bare railing also
    // beats one with a life ring, which asks what to do.
    const taken = new Set([...props, ...npcs].map(p => tileOf(p)))
    const free = tiles.flatMap((tile, i) =>
      tile === at && !taken.has(i) ? [i] : [],
    )
    return [...things(at).map(p => tileOf(p)), ...free]
  }
  if (id === 'captain') {
    // While the bridge is locked, the muster officer has what opens it.
    const isShut = rooms.some(r => r.kind === room && r.locked)
    const host = isShut ? 'muster' : id
    return npcs.filter(n => n.id === host).map(n => tileOf(n))
  }
  const [mainThing] = offer?.props ?? []
  if (mainThing) {
    return things(mainThing)
      .filter(p => roomOf(p).kind === room)
      .map(p => tileOf(p))
  }
  // Guests talk through locked doors. Enough of the crew are out and about.
  const isStaff = id === 'crew'
  const { met } = sysOf(s)
  return npcs
    .filter(n => n.staff === isStaff && !met.includes(n.id) && !isZombie(n))
    .filter(n => !CREW_ONLY.has(roomOf(n).kind))
    .flatMap(n => [tileOf(n), ...(isStaff ? [] : doorsTo(s, n.roomId))])
}

const doorsTo = ({ ship }: GameState, roomId: string): number[] =>
  [...lookup(ship).locked].flatMap(([i, { id }]) => (id === roomId ? [i] : []))
