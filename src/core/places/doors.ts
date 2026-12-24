import { narrate, npcName, roomName, toast, type Ctx } from '../context'
import { prose } from './prose'
import { talk } from './talk'
import type { Room } from '../types'

/** What happens at a locked door. Whoever is in a cabin talks through it. */
export function knock(c: Ctx, room: Room) {
  const { x, y } = c.s.player
  if (room.kind !== 'cabin') {
    return narrate(
      c,
      prose(c, 'crewDoor', x + y),
      `Visitors with a sticker may go in. Ask ${npcName(c, 'muster')} at ` +
        `${roomName(c, 'muster')}.`,
    )
  }
  const guest = c.s.ship.npcs.find(n => n.roomId === room.id)
  if (!guest) return narrate(c, prose(c, 'cabinDoor', x + y))
  toast(c, 'The door opens, as far as the chain lets it.')
  talk(c, guest)
}
