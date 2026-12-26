import { Retry, type Builder } from './builder'
import type { Room, RoomKind } from '../types'

const areaOf = (room: Room) => room.w * room.h

/** Loose chairs, which can be walked over. */
function addSeats(b: Builder, room: Room, count: number) {
  let placed = 0
  for (const i of b.r.shuffle(b.cells(room))) {
    if (placed >= count) break
    if (b.used[i] || !b.isFree(i)) continue
    if (b.around(i).some(n => b.tiles[n] === 'door')) continue
    b.put('chair', i, room, false)
    placed++
  }
}

/** Tables with chairs beside them, from the middle of the room outwards. */
function addTables(b: Builder, room: Room, count: number) {
  let left = count
  for (const i of b.spots(room).toReversed()) {
    if (left <= 0) break
    if (!b.canBlock(i)) continue
    b.put('table', i, room)
    left--
    for (const n of [i - 1, i + 1]) {
      if (b.isFree(n) && !b.used[n] && b.tiles[n] === b.tiles[i]) {
        b.put('chair', n, room, false)
      }
    }
  }
}

function furnishPlayerCabin(b: Builder, room: Room) {
  b.require('bed', room)
  b.require('toilet', room)
  b.require('sink', room)
  b.require('wardrobe', room)
}

function furnishCabin(b: Builder, room: Room) {
  b.require('bed', room)
  if (areaOf(room) > 9) b.place(b.r.pick(['wardrobe', 'plant']), room, 1)
  if (areaOf(room) > 14) b.place('bed', room, 1)
}

function furnishRestroom(b: Builder, room: Room) {
  b.require('toilet', room)
  b.require('sink', room)
  b.place('toilet', room, areaOf(room) > 11 ? 2 : 0)
}

function furnishBuffet(b: Builder, room: Room) {
  b.row('buffetCounter', room, 3, 6)
  b.require('sink', room)
  addTables(b, room, Math.floor(areaOf(room) / 14))
  b.place('plant', room, 1)
}

function furnishBar(b: Builder, room: Room) {
  b.row('barCounter', room, 2, 4)
  addTables(b, room, Math.floor(areaOf(room) / 12))
  b.place('noticeBoard', room, 1)
}

function furnishMedical(b: Builder, room: Room) {
  b.require('medBed', room)
  b.require('medCabinet', room)
  b.require('sink', room)
  if (areaOf(room) > 20) b.place('medBed', room, 1)
}

function furnishMuster(b: Builder, room: Room) {
  b.require('noticeBoard', room)
  b.require('waterFountain', room)
  addSeats(b, room, Math.floor(areaOf(room) / 6))
}

function furnishTheatre(b: Builder, room: Room) {
  b.row('stage', room, 3, 5)
  b.require('waterFountain', room)
  addSeats(b, room, Math.floor(areaOf(room) / 3.5))
  b.place('plant', room, 1)
}

function furnishShop(b: Builder, room: Room) {
  b.row('giftCounter', room, 2, 4)
  b.place('plant', room, 1)
}

function furnishBridge(b: Builder, room: Room) {
  b.require('helm', room)
  b.require('console', room)
  b.place('console', room, b.r.int(1, 2))
}

function furnishCrewRoom(b: Builder, room: Room) {
  b.require('crate', room, 2)
  b.place('crate', room, b.r.int(0, 2))
  b.place('table', room, 1)
}

/** Rooms are furnished in this order, which feeds the random draws. */
const FURNISHERS: readonly [RoomKind, (b: Builder, room: Room) => void][] = [
  ['playerCabin', furnishPlayerCabin],
  ['cabin', furnishCabin],
  ['restroom', furnishRestroom],
  ['buffet', furnishBuffet],
  ['bar', furnishBar],
  ['medical', furnishMedical],
  ['muster', furnishMuster],
  ['theatre', furnishTheatre],
  ['shop', furnishShop],
  ['bridge', furnishBridge],
  ['crew', furnishCrewRoom],
]

function furnishCorridors(b: Builder, corridors: Room[]) {
  for (const room of b.r.shuffle(corridors).slice(0, 2)) {
    b.place('waterFountain', room, 1)
    b.place('plant', room, 1)
  }
}

function furnishPool(b: Builder, pool: Room) {
  const { r } = b
  const poolSide = r.shuffle(b.cells(pool).filter(i => b.tiles[i] === 'deck'))
  b.place('waterFountain', pool, 1, poolSide)
  if (b.place('deckChair', pool, r.int(4, 6), poolSide) < 3) {
    throw new Retry('deck chairs')
  }
}

function furnishOpenDeck(b: Builder, outer: Room, pool: Room) {
  const { r } = b
  const inPool = new Set(b.cells(pool))
  const cells = b.cells(outer)
  const deck = cells.filter(i => b.tiles[i] === 'deck' && !inPool.has(i))
  const byRail = deck.filter(i =>
    b.around(i).some(n => b.tiles[n] === 'railing'),
  )
  b.place('lifeboat', outer, r.int(3, 5), r.shuffle(byRail))
  b.place('deckChair', outer, r.int(0, 2), r.shuffle(deck))
  b.place('plant', outer, r.int(1, 3), r.shuffle(deck))
  const rail = cells.filter(
    i => b.tiles[i] === 'railing' && b.around(i).some(n => b.isFree(n)),
  )
  for (const i of r.shuffle(rail).slice(0, r.int(5, 8))) {
    b.put('lifeRing', i, outer)
  }
}

export function furnish(b: Builder) {
  const roomsOf = (kind: RoomKind) => b.rooms.filter(q => q.kind === kind)
  for (const [kind, furnishRoom] of FURNISHERS) {
    for (const room of roomsOf(kind)) furnishRoom(b, room)
  }
  furnishCorridors(b, roomsOf('corridor'))
  const [pool] = roomsOf('pool')
  const [outer] = roomsOf('outerDeck')
  if (!pool || !outer) throw new Retry('no pool')
  furnishPool(b, pool)
  furnishOpenDeck(b, outer, pool)
}
