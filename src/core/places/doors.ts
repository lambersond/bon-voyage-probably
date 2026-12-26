import { narrate, npcName, roomName, toast, type Ctx } from '../context'
import { keysTo } from '../favors'
import { openCabin } from './favors'
import { prose } from './prose'
import { talk } from './talk'
import type { Room } from '../types'

/** What happens at a locked door. Whoever is in a cabin talks through it. */
export function knock(c: Ctx, room: Room) {
  const { x, y } = c.s.player
  const lost = keysTo(c.s, room)
  if (lost) return openCabin(c, room, lost)
  if (room.kind !== 'cabin') {
    return narrate(
      c,
      prose(c, 'crewDoor', x + y),
      `Visitors with a sticker may go in. Ask ${npcName(c, 'muster')} at ` +
        `${roomName(c, 'muster')}.`,
    )
  }
  const guests = c.s.ship.npcs.filter(n => n.roomId === room.id)
  const guest = guests.find(n => !c.y.met.includes(n.id)) ?? guests[0]
  if (!guest) return narrate(c, prose(c, 'cabinDoor', x + y))
  toast(c, 'The door opens, as far as the chain lets it.')
  talk(c, guest)
}
