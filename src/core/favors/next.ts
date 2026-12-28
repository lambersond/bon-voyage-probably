import { doorsTo, tileOf } from '../grid'
import { inText, ITEMS } from '../items'
import { listed } from '../text'
import { DAY_START } from '../time'
import { BROKEN, FAVOR_POINTS, GIFTS, LOST } from './constants'
import { errandsOf, isOver, pointsFor } from './errands'
import {
  favorsOf,
  fitting,
  isDone,
  isGoodFor,
  isSomebodys,
  labelOf,
} from './favors'
import { nextForErrand } from './next-errand'
import { nameOf, placeOf, roomOf, searchIn, whereIs } from './whereabouts'
import type { Errand, Favor } from '../context'
import type { GameState, GoalView, Quality } from '../types'
import type { GiftsDef, LostDef, Next } from './types'

/** What to buy, for whoever has not found anything that would do. */
function shopping({ ship }: GameState, hint: string): Next {
  return {
    hint,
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
      hint: `Last seen ${placeOf(s, room)}. ${instead} will do, but it pays nothing`,
      tiles: searchIn(s, room.id),
    }
  }
  const npc = npcs.find(n => n.id === owner)!
  const to = `${whereIs(s, npc)}${item === lost ? '' : ' (no pay)'}`
  const cabin = rooms.find(r => r.id === favor.cabinId && r.locked)
  return cabin
    ? {
        hint: `Open ${cabin.name}, or take the keys to ${to}`,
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
    const things = listed(missing.map(quality => `something ${quality}`))
    return shopping(s, `For ${nameOf(npc)}. Find or buy ${things}`)
  }
  return {
    hint: `You have everything. Take it to ${whereIs(s, npc)}`,
    tiles: [tileOf(s.ship, npc)],
  }
}

function nextForBroken(s: GameState, favor: Favor): Next {
  const { props } = s.ship
  const [item] = fitting(s, favor)
  if (item) {
    const place = placeOf(s, roomOf(s.ship, favor.roomId))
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
  if (!lying) {
    return shopping(
      s,
      `Needs something ${needs}. Look around, or try the gift shop`,
    )
  }
  const room = roomOf(s.ship, lying.roomId)
  return {
    hint: `Needs something ${needs}. Look for it ${placeOf(s, room)}`,
    tiles: searchIn(s, room.id),
  }
}

function nextForFavor(s: GameState, favor: Favor): Next {
  if (isDone(favor)) return { hint: '', tiles: [] }
  const gifts = GIFTS[favor.id]
  if (gifts) return nextForGifts(s, favor, gifts)
  const lost = LOST[favor.id]
  return lost ? nextForLost(s, favor, lost) : nextForBroken(s, favor)
}

/** What to do for something on the list. The arrow goes by this as well. */
export function nextOf(s: GameState, id: string): Next | undefined {
  const favor = favorsOf(s).find(f => f.id === id)
  if (favor) return nextForFavor(s, favor)
  const errand = errandsOf(s).find(e => e.id === id)
  return errand && nextForErrand(s, errand)
}

const viewOf = (
  s: GameState,
  { id }: Favor | Errand,
  isFinished: boolean,
  points: number,
): GoalView => ({
  id,
  label: labelOf(id),
  hint: nextOf(s, id)!.hint,
  status: isFinished ? 'done' : 'open',
  opensAt: DAY_START,
  points,
})

/** What the player has been asked to do, or has seen that needs doing. */
export const favorViews = (s: GameState): GoalView[] => [
  ...favorsOf(s)
    .filter(favor => favor.isKnown)
    .map(favor => viewOf(s, favor, isDone(favor), FAVOR_POINTS)),
  ...errandsOf(s)
    .filter(errand => errand.isKnown)
    .map(errand => viewOf(s, errand, isOver(errand), pointsFor(errand))),
]
