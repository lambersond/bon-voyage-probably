import { Retry, type Builder } from './builder'
import { addTables, areaOf } from './tables'
import type { Room, RoomKind } from '../types'

/** Columns that one engine takes up, and the row behind the front one. */
const ENGINE = { w: 3, h: 2 } as const

function furnishBunks(b: Builder, room: Room) {
  b.require('bunk', room, 2)
  b.require('locker', room)
  if (areaOf(room) > 14) b.place('bunk', room, 1)
  if (areaOf(room) > 11) b.place('locker', room, 1)
}

function furnishMess(b: Builder, room: Room) {
  b.require('sink', room)
  b.require('waterFountain', room)
  b.require('rota', room)
  addTables(b, room, Math.floor(areaOf(room) / 9))
}

function furnishLaundry(b: Builder, room: Room) {
  b.line('washer', room, 3, 6)
  b.require('sink', room)
  b.require('cart', room, 2)
  b.place('cart', room, Math.floor(areaOf(room) / 20))
}

function furnishStores(b: Builder, room: Room) {
  b.line('shelf', room, 2, 6)
  b.place('barrel', room, b.r.int(1, 2))
  if (areaOf(room) > 14) b.place('shelf', room, 1)
}

/** Engines side by side, with a way around each of them. */
function furnishEngineRoom(b: Builder, room: Room) {
  const count = Math.floor((room.w - 1) / (ENGINE.w + 1))
  if (count === 0 || room.h < ENGINE.h + 2) throw new Retry('engine')
  for (let n = 0; n < count; n++) {
    const x = room.x + 1 + n * (ENGINE.w + 1)
    const y = room.y + room.h - 1 - ENGINE.h
    const cells = b.cells({ x, y, ...ENGINE })
    if (b.place('engine', room, cells.length, cells) < cells.length) {
      throw new Retry('engine')
    }
  }
  b.place('controls', room, 1)
}

function furnishBoilerRoom(b: Builder, room: Room) {
  b.line('boiler', room, 2, 5)
  b.require('pump', room, 2)
  b.place('pump', room, Math.floor(areaOf(room) / 20))
  b.place('barrel', room, b.r.int(1, 2))
}

function furnishControlRoom(b: Builder, room: Room) {
  b.line('controls', room, 2, 4)
  b.require('rota', room)
}

function furnishWorkshop(b: Builder, room: Room) {
  b.line('workbench', room, 2, 3)
  b.require('locker', room)
  b.place('barrel', room, 1)
  b.place('shelf', room, 1)
}

/** Rooms on the decks below, where nothing is there for the guests. */
export const FURNISHERS_BELOW: readonly [
  RoomKind,
  (b: Builder, room: Room) => void,
][] = [
  ['bunks', furnishBunks],
  ['mess', furnishMess],
  ['laundry', furnishLaundry],
  ['stores', furnishStores],
  ['engine', furnishEngineRoom],
  ['boilers', furnishBoilerRoom],
  ['control', furnishControlRoom],
  ['workshop', furnishWorkshop],
]
