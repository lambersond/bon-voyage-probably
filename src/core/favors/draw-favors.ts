import { CREW_ROOMS } from '../constants'
import { ITEMS } from '../items'
import { makeRng, type Rng } from '../rng'
import {
  BROKEN,
  GIFT_COUNT,
  GIFTS,
  KEYS_CHANCE,
  LOST,
  LYING_AROUND,
  PUBLIC_ROOMS,
  SECRET_COUNT,
} from './constants'
import { layOut } from './lay-out'
import type { Favor } from '../context'
import type { Prop, PropKind, Room, Ship } from '../types'
import type { Loose, Use } from './types'

const USES = Object.keys(LYING_AROUND) as Use[]

/** Somebody aboard has lost something, more often than not their keys. */
function drawLost(r: Rng, { npcs }: Ship) {
  const rows = Object.entries(LOST).filter(([, { owner }]) =>
    npcs.some(n => n.id === owner),
  )
  const keys = rows.filter(([, { secret }]) => secret)
  const others = rows.filter(([, { secret }]) => !secret)
  return r.pick(keys.length > 0 && r.chance(KEYS_CHANCE) ? keys : others)
}

/** The health guide says that there is water by the pool. */
const isPromised = (kind: PropKind, room: Room) =>
  kind === 'waterFountain' && room.kind === 'pool'

function breakable({ rooms, props }: Ship, kind: PropKind): Prop[] {
  const open = rooms.filter(
    room => !CREW_ROOMS.has(room.kind) && !isPromised(kind, room),
  )
  return props.filter(
    p => p.kind === kind && open.some(({ id }) => id === p.roomId),
  )
}

/** Something is out of order, and what somebody has lost does not mend it. */
function drawBroken(r: Rng, ship: Ship, lost: string) {
  const [id, { needs, prop }] = r.pick(
    Object.entries(BROKEN).filter(
      ([, row]) => row.needs !== lost && breakable(ship, row.prop).length > 0,
    ),
  )
  return { id, needs, prop: r.pick(breakable(ship, prop)) }
}

/** An empty cabin, best one that is locked. */
function drawCabin(r: Rng, { rooms, npcs }: Ship) {
  const empty = rooms.filter(
    room => room.kind === 'cabin' && !npcs.some(n => n.roomId === room.id),
  )
  const cabins = r.shuffle(empty)
  return cabins.find(({ locked }) => locked) ?? cabins[0]!
}

/** Somebody aboard has promised presents. */
const drawGifts = (r: Rng, { npcs }: Ship) =>
  r.pick(
    Object.entries(GIFTS).filter(([, { owner }]) =>
      npcs.some(n => n.id === owner),
    ),
  )

/**
 * Somebody has lost something, something is broken, and people at home would
 * like presents. What is lost is good for nothing else. What mends something
 * may be a present as well, and then the player decides.
 */
export function drawFavors(seed: string, ship: Ship) {
  const r = makeRng(`${seed}|favors`)
  const [lostId, { owner, item, secret }] = drawLost(r, ship)
  const missing = ITEMS[item].quality!
  const broken = drawBroken(r, ship, missing)
  const uses = USES.filter(use => use !== missing)
  const [giftsId, { owner: giver }] = drawGifts(r, ship)
  const gifts = r.shuffle(uses).slice(0, GIFT_COUNT)

  const home = ship.rooms.find(room => room.kind === 'playerCabin')!
  const roomOf = (id: string) => ship.npcs.find(n => n.id === id)!.roomId
  const rooms = r.shuffle(ship.rooms.filter(q => PUBLIC_ROOMS.has(q.kind)))
  const lastSeen = rooms.find(({ id }) => id !== roomOf(owner))!
  const others = rooms.filter(room => room !== lastSeen)
  const things: Loose[] = [
    { kind: 'thing', item, room: lastSeen },
    ...uses.map((use, n): Loose => ({
      kind: 'thing',
      item: r.pick(LYING_AROUND[use]),
      // The first find lies where the day begins, and is good for something.
      room: use === gifts[0] ? home : others[n]!,
    })),
  ]
  const cabin = secret && drawCabin(r, ship)
  if (cabin) {
    const isLeft = (id: string) => !things.some(thing => thing.item === id)
    things.push(
      {
        kind: 'thing',
        item: LYING_AROUND[broken.needs].find(id => isLeft(id)),
        room: cabin,
      },
      ...Array.from({ length: SECRET_COUNT }, () => ({
        kind: secret.props,
        room: cabin,
      })),
    )
  }
  const withCabin = (locked: boolean) =>
    ship.rooms.map(room => (room === cabin ? { ...room, locked } : room))
  const { props } = layOut({ ...ship, rooms: withCabin(false) }, things, r)
  const favors: Favor[] = [
    {
      id: lostId,
      wants: [missing],
      isKnown: false,
      roomId: lastSeen.id,
      ...(cabin && { cabinId: cabin.id }),
    },
    {
      id: broken.id,
      wants: [broken.needs],
      isKnown: false,
      roomId: broken.prop.roomId,
    },
    { id: giftsId, wants: gifts, isKnown: false, roomId: roomOf(giver) },
  ]
  return {
    favors,
    ship: {
      ...ship,
      rooms: withCabin(true),
      props: props.map(p =>
        p.id === broken.prop.id ? { ...p, isBroken: true } : p,
      ),
    },
  }
}
