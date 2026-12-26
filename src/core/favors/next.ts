import { withoutTitle, type Favor } from '../context'
import { doorsTo, DRY, lookup, roomAt, roomsBeside, tileOf } from '../grid'
import { inText, ITEMS } from '../items'
import { DAY_START } from '../time'
import { BROKEN, FAVOR_POINTS, GIFTS, LOST } from './constants'
import {
  favorsOf,
  fitting,
  isDone,
  isGoodFor,
  isSomebodys,
  labelOf,
} from './favors'
import type {
  GameState,
  GoalView,
  Npc,
  Quality,
  Room,
  RoomKind,
  Ship,
} from '../types'
import type { GiftsDef, LostDef, Next } from './types'

const roomOf = ({ rooms }: Ship, id: string) => rooms.find(r => r.id === id)!

/** Where there is room to stand in a room. */
function floorOf(ship: Ship, roomId: string) {
  const { room, walk } = lookup(ship)
  return [...room].flatMap((n, i) =>
    ship.rooms[n - 1]?.id === roomId && walk[i] === DRY ? [i] : [],
  )
}

/** Where that is, for rooms without a proper name. */
const PLACES: Partial<Record<RoomKind, string>> = {
  playerCabin: 'in your cabin',
  corridor: 'in the corridor',
  outerDeck: 'on the open deck',
}

const placeOf = ({ kind, name }: Room) =>
  PLACES[kind] ?? `${kind === 'cabin' ? 'in' : 'at'} ${name}`

const nameOf = ({ name }: Npc) => withoutTitle(name).replace(/^Your/, 'your')

/**
 * Who it is, and where. Guests do not always stay where they belong, and may
 * stand in a door, which is in no room.
 */
function whereIs({ ship }: GameState, npc: Npc) {
  const { x, y, roomId } = npc
  const room =
    roomAt(ship, x, y) ?? roomsBeside(ship, x, y)[0] ?? roomOf(ship, roomId)
  return `${nameOf(npc)}, ${placeOf(room)}`
}

/** To the room where something lies. The last few steps are the search. */
function searchIn({ player, ship }: GameState, roomId: string) {
  const isThere = roomAt(ship, player.x, player.y)?.id === roomId
  return isThere ? [] : floorOf(ship, roomId)
}

/** What to buy, for whoever has not found anything that would do. */
function shopping({ ship }: GameState, wants: string): Next {
  return {
    hint: `${wants}. Look around, or try the gift shop`,
    tiles: ship.props
      .filter(p => p.kind === 'giftCounter')
      .map(p => tileOf(ship, p)),
  }
}

/** Whoever finds the keys passes the door on their tag before giving them back. */
function nextForLost(
  s: GameState,
  favor: Favor,
  { owner, item: lost }: LostDef,
): Next {
  const { npcs, rooms } = s.ship
  const [item] = fitting(s, favor)
  if (!item) {
    const room = roomOf(s.ship, favor.roomId)
    const instead =
      lost === 'keys' ? 'A copy' : `Something ${ITEMS[lost].quality}`
    return {
      hint: `Last seen ${placeOf(room)}. ${instead} would do, unpaid`,
      tiles: searchIn(s, room.id),
    }
  }
  const npc = npcs.find(n => n.id === owner)!
  const to = `${whereIs(s, npc)}${item === lost ? '' : ', unpaid'}`
  const cabin = rooms.find(r => r.id === favor.cabinId && r.locked)
  return cabin
    ? {
        hint: `They open ${cabin.name}. Or take them to ${to}`,
        tiles: doorsTo(s.ship, cabin.id),
      }
    : {
        hint: `Take the ${inText(item)} to ${to}`,
        tiles: [tileOf(s.ship, npc)],
      }
}

function nextForGifts(s: GameState, favor: Favor, { owner }: GiftsDef): Next {
  const isThere = (quality: Quality) =>
    s.bag.some(item => ITEMS[item].quality === quality)
  const missing = favor.wants.filter(quality => !isThere(quality))
  const npc = s.ship.npcs.find(n => n.id === owner)!
  if (missing.length > 0) {
    return shopping(s, `For ${nameOf(npc)}. Missing: ${missing.join(', ')}`)
  }
  return {
    hint: `You have it all. Take it to ${whereIs(s, npc)}`,
    tiles: [tileOf(s.ship, npc)],
  }
}

function nextForBroken(s: GameState, favor: Favor): Next {
  const { props } = s.ship
  const [item] = fitting(s, favor)
  if (item) {
    const place = placeOf(roomOf(s.ship, favor.roomId))
    return {
      hint: `The ${inText(item)} might do. Try it ${place}`,
      tiles: props.filter(p => p.isBroken).map(p => tileOf(s.ship, p)),
    }
  }
  const { needs } = BROKEN[favor.id]!
  // Nobody is told to take what belongs to somebody else.
  const lying = props.find(
    p => p.item && isGoodFor(p.item, favor) && !isSomebodys(s, p),
  )
  if (!lying) return shopping(s, `Needs something ${needs}`)
  const room = roomOf(s.ship, lying.roomId)
  return {
    hint: `Something ${needs} was seen ${placeOf(room)}`,
    tiles: searchIn(s, room.id),
  }
}

/** What to do for a favor now. The list and the arrow both go by this. */
export function nextFor(s: GameState, favor: Favor): Next {
  if (isDone(favor)) return { hint: '', tiles: [] }
  const gifts = GIFTS[favor.id]
  if (gifts) return nextForGifts(s, favor, gifts)
  const lost = LOST[favor.id]
  return lost ? nextForLost(s, favor, lost) : nextForBroken(s, favor)
}

/** What the player has been asked to do, or has seen that needs doing. */
export const favorViews = (s: GameState): GoalView[] =>
  favorsOf(s)
    .filter(favor => favor.isKnown)
    .map(favor => ({
      id: favor.id,
      label: labelOf(favor.id),
      hint: nextFor(s, favor).hint,
      status: isDone(favor) ? 'done' : 'open',
      opensAt: DAY_START,
      points: FAVOR_POINTS,
    }))
