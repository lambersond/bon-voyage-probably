import { CREW_ROOMS } from '../constants'
import { LOCK_TEXT } from '../content/lock-text'
import {
  award,
  carries,
  flag,
  narrate,
  npcName,
  open,
  roomName,
  setFlag,
  toast,
  type Ctx,
  type SceneFn,
} from '../context'
import { ERRANDS, errandsOf, keysTo } from '../favors'
import { offLimits } from '../grid'
import { NOISE, PIN_COUNT, RUDE } from './constants'
import { openCabin } from './favors'
import { isUnheard, tryLock } from './locks'
import { leave } from './offers'
import { prose } from './prose'
import { talk } from './talk'
import type { Room, RoomKind } from '../types'

/** Doors with something written on them. */
const SIGNS: Partial<Record<RoomKind, string>> = {
  cabin: 'cabinDoor',
  bunks: 'bunksDoor',
  stores: 'storesDoor',
}

/** Whoever is in there with the door locked. */
const hostIn = (c: Ctx, { id }: Room) =>
  c.s.ship.npcs.find(n => n.roomId === id)

function signOn(c: Ctx, room: Room): string {
  const { player, ship } = c.s
  const things = errandsOf(c.s).flatMap(({ id }) => ERRANDS[id]!.thing ?? [])
  const special = things.find(({ name }) => name === room.name)?.sign
  if (special) return special
  const host = hostIn(c, room)
  if (host) return host.staff ? LOCK_TEXT.denied : LOCK_TEXT.hiding
  const other = offLimits(ship, room) > 0 ? 'crewDoor' : 'officeDoor'
  return prose(c, SIGNS[room.kind] ?? other, player.x + player.y)
}

/** What a locked door says, and who else might open it. */
function pagesOn(c: Ctx, room: Room): string[] {
  const advice =
    `Visitors with a sticker may go in. Ask ${npcName(c, 'muster')} at ` +
    `${roomName(c, 'muster')}.`
  return [signOn(c, room), ...(CREW_ROOMS.has(room.kind) ? [advice] : [])]
}

/** Whoever is in a cabin talks through the door. */
function guestIn(c: Ctx, { id, kind }: Room) {
  if (kind !== 'cabin') return
  const guests = c.s.ship.npcs.filter(n => n.roomId === id)
  return guests.find(n => !c.y.met.includes(n.id)) ?? guests[0]
}

/** What happens at a locked door. */
export function knock(c: Ctx, room: Room) {
  const lost = keysTo(c.s, room)
  if (lost) {
    openCabin(c, room, lost)
    return award(c, 'inspection')
  }
  const guest = guestIn(c, room)
  if (guest) {
    toast(c, 'The door opens, as far as the chain lets it.')
    return talk(c, guest)
  }
  if (carries(c, 'fork')) return open(c, 'door', room.id)
  const isNew = !flag(c, 'keyhole')
  narrate(c, ...pagesOn(c, room), ...(isNew ? [LOCK_TEXT.keyhole] : []))
  setFlag(c, 'keyhole')
}

/** What it costs to try. */
function riskOf(c: Ctx, room: Room) {
  const host = hostIn(c, room)
  if (host?.staff) return `They will see you: +${RUDE} suspicion`
  if (host) return 'Somebody is in there'
  return isUnheard(c, room.id)
    ? 'Nobody would hear it here'
    : `A mistake is loud: +${NOISE} suspicion`
}

export const doorScenes: Record<string, SceneFn> = {
  /** arg is the id of the room. */
  door: (c, roomId) => {
    const room = c.s.ship.rooms.find(r => r.id === roomId)!
    return {
      pages: pagesOn(c, room),
      choices: [
        {
          label: 'Pick the lock',
          hint: `${PIN_COUNT} pins, a minute each. ${riskOf(c, room)}`,
          run: q => tryLock(q, roomId),
        },
        leave('Leave it shut'),
      ],
    }
  },
}
