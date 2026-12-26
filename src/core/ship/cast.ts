import { contains, DIRS, STEP } from '../grid'
import { EXTRAS, LEADS } from './roles'
import type { Dir, Room } from '../types'
import type { Builder } from './builder'
import type { Role } from './types'

/** Put everyone somewhere reachable. False if a lead has no room to stand. */
export function castGuests(b: Builder): boolean {
  const { r } = b
  if (!castAll(b, LEADS)) return false
  const wanted = r.int(4, 7)
  let placed = 0
  for (const role of r.shuffle(EXTRAS)) {
    if (placed >= wanted) break
    if (stand(b, role)) placed++
  }
  return placed >= 4
}

/** False if there is no room to stand for one of them. */
export const castAll = (b: Builder, roles: readonly Role[]) =>
  roles.every(role => stand(b, role))

/** Finds somebody a place in one of their rooms. */
function stand(b: Builder, role: Role): boolean {
  const { r } = b
  for (const kind of role.rooms) {
    const rooms = r.shuffle(b.rooms.filter(q => q.kind === kind))
    for (const room of rooms) {
      const i = r.shuffle(b.cells(room)).find(k => fits(b, room, k))
      if (i === undefined) continue
      const x = i % b.width
      const y = Math.floor(i / b.width)
      const open = DIRS.filter(d => {
        const [dx, dy] = STEP[d]
        return b.isFree(b.at(x + dx, y + dy))
      })
      const facing: Dir = open.includes('down') ? 'down' : r.pick(open)
      b.npcs.push({
        id: role.id,
        name: r.pick(role.names),
        sprite: role.sprite,
        staff: role.staff,
        x,
        y,
        facing,
        roomId: room.id,
      })
      b.taken[i] = 1
      return role.id !== 'chairman' || giveChairs(b, room, i)
    }
  }
  return false
}

/** Deck chairs to rearrange. False if there is no room for two. */
function giveChairs(b: Builder, deck: Room, at: number): boolean {
  const steps = (i: number) =>
    Math.abs((i % b.width) - (at % b.width)) +
    Math.abs(Math.floor(i / b.width) - Math.floor(at / b.width))
  const close = b.r
    .shuffle(b.cells(deck))
    .filter(i => steps(i) <= 2 && isPlainDeck(b, i))
  return b.place('deckChair', deck, 3, close) >= 2
}

/** Open deck, but not the part around the pool. */
const isPlainDeck = (b: Builder, i: number) =>
  b.tiles[i] === 'deck' &&
  !b.rooms.some(
    q => q.kind === 'pool' && contains(q, i % b.width, Math.floor(i / b.width)),
  )

function fits(b: Builder, room: Room, i: number): boolean {
  if (!b.canBlock(i)) return false
  return room.kind !== 'outerDeck' || isPlainDeck(b, i)
}
