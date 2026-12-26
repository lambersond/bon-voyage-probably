import { CREW_ROOMS } from '../constants'
import { sysOf } from '../context'
import { favorsOf, nextFor } from '../favors'
import { defOf, type GoalDef } from '../goals'
import { doorsTo, tileAt, tileOf } from '../grid'
import { nearestOf } from '../minute'
import { isZombie, zombiesOf } from '../undead'
import { HOME, isHome } from './way-home'
import type { GameState, Spot } from '../types'

/** Where to go for a goal or a favor, or home. Nowhere for who is there. */
export function goalPlace(s: GameState, id: string): Spot | undefined {
  if (id === HOME) return isHome(s) ? undefined : s.ship.spawn
  const favor = favorsOf(s).find(f => f.id === id)
  const tiles = favor ? nextFor(s, favor).tiles : tilesFor(s, id)
  const { at, steps } = nearestOf(s, tiles)
  if (steps < 0) return
  const { width } = s.ship
  return { x: at % width, y: Math.floor(at / width) }
}

/** The same for a goal that is still open. */
function tilesFor(s: GameState, id: string): number[] {
  const { goals, pastime, player, ship } = s
  const goal = defOf(id)
  const isOpen = goals.some(g => g.id === id && g.status === 'open')
  const isResting = pastime !== undefined && pastime.id === goal.pastime?.id
  const isThere = tileAt(ship, player.x, player.y) === goal.at
  return !isOpen || isResting || isThere ? [] : placesFor(s, goal)
}

/** The tiles to walk up to for a goal, in reach or not. */
function placesFor(s: GameState, { id, at, offer, room }: GoalDef): number[] {
  const { npcs, props, rooms, tiles } = s.ship
  const placeOf = (spot: Spot) => tileOf(s.ship, spot)
  const things = (kind: string) =>
    props.filter(p => p.kind === kind && !p.isBroken)
  const roomOf = (thing: { roomId: string }) =>
    rooms.find(r => r.id === thing.roomId)!

  if (id === 'bills' && s.bag.includes('bills')) {
    return zombiesOf(s.ship).map(n => placeOf(n))
  }
  if (at) {
    // Nobody can walk where something or someone stands. A bare railing also
    // beats one with a life ring, which asks what to do.
    const taken = new Set([...props, ...npcs].map(p => placeOf(p)))
    const free = tiles.flatMap((tile, i) =>
      tile === at && !taken.has(i) ? [i] : [],
    )
    return [...things(at).map(p => placeOf(p)), ...free]
  }
  if (id === 'captain') {
    // While the bridge is locked, the muster officer has what opens it.
    const isShut = rooms.some(r => r.kind === room && r.locked)
    const host = isShut ? 'muster' : id
    return npcs.filter(n => n.id === host).map(n => placeOf(n))
  }
  const [mainThing] = offer?.props ?? []
  if (mainThing) {
    return things(mainThing)
      .filter(p => roomOf(p).kind === room)
      .map(p => placeOf(p))
  }
  // Guests talk through the doors of locked cabins. Enough of the crew are out
  // and about.
  const { met } = sysOf(s)
  return npcs
    .filter(n => n.staff === (id === 'crew'))
    .filter(n => !met.includes(n.id) && !isZombie(n))
    .filter(n => !CREW_ROOMS.has(roomOf(n).kind))
    .flatMap(n => [
      placeOf(n),
      ...(roomOf(n).kind === 'cabin' ? doorsTo(s.ship, n.roomId) : []),
    ])
}
