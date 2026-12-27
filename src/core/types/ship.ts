import type { ItemId } from './item'

export type Dir = 'up' | 'down' | 'left' | 'right'

/** A tile, by its column and row. */
export interface Spot {
  x: number
  y: number
}

export type RoomKind =
  | 'cabin'
  | 'playerCabin'
  | 'corridor'
  | 'buffet'
  | 'bar'
  | 'pool'
  | 'medical'
  | 'muster'
  | 'theatre'
  | 'shop'
  | 'restroom'
  | 'bridge'
  | 'crew'
  | 'outerDeck'
  // Below the last guest deck.
  | 'bunks'
  | 'mess'
  | 'laundry'
  | 'stores'
  | 'engine'
  | 'boilers'
  | 'control'
  | 'workshop'

export type TileKind =
  | 'sea'
  | 'hull'
  | 'railing'
  | 'deck'
  | 'floor'
  | 'carpet'
  | 'tileFloor'
  | 'crewFloor'
  | 'wall'
  | 'door'
  | 'crewDoor'
  | 'stairsUp'
  | 'stairsDown'
  // Down as well, with a rope across.
  | 'stairsRoped'
  | 'lift'
  | 'pool'

export type PropKind =
  | 'bed'
  | 'wardrobe'
  | 'table'
  | 'chair'
  | 'buffetCounter'
  | 'barCounter'
  | 'giftCounter'
  | 'waterFountain'
  | 'sink'
  | 'toilet'
  | 'deckChair'
  | 'lifeRing'
  | 'lifeboat'
  | 'medCabinet'
  | 'medBed'
  | 'stage'
  | 'plant'
  | 'helm'
  | 'console'
  | 'noticeBoard'
  | 'towelAnimal'
  | 'crate'
  | 'puddle'
  | 'iceChunk'
  | 'thing'
  // What is behind the door of somebody who has lost their keys.
  | 'portrait'
  | 'hats'
  | 'towels'
  | 'notes'
  // Below, where guests are not supposed to be.
  | 'bunk'
  | 'locker'
  | 'rota'
  | 'washer'
  | 'cart'
  | 'shelf'
  | 'engine'
  | 'boiler'
  | 'pump'
  | 'controls'
  | 'workbench'
  | 'barrel'

export type SpriteKind =
  | 'player'
  | 'captain'
  | 'officer'
  | 'doctor'
  | 'cook'
  | 'bartender'
  | 'steward'
  | 'musician'
  | 'clerk'
  | 'passengerA'
  | 'passengerB'
  | 'passengerC'
  | 'passengerD'
  | 'cabinMate'
  | 'engineer'
  | 'mechanic'
  | 'launderer'
  | 'deckhand'

export interface Room {
  id: string
  kind: RoomKind
  name: string
  x: number
  y: number
  w: number
  h: number
  /** Nobody gets in while this is set. */
  locked?: boolean
  /** Guests get noticed here, even though the deck is one for guests. */
  isOffLimits?: boolean
}

export interface Prop {
  id: string
  kind: PropKind
  x: number
  y: number
  solid: boolean
  roomId: string
  /** What a loose thing is. Whoever picks it up has it in the bag. */
  item?: ItemId
  /** Out of order, until somebody mends it. */
  isBroken?: boolean
}

export interface Npc {
  id: string
  name: string
  sprite: SpriteKind
  staff: boolean
  x: number
  y: number
  facing: Dir
  roomId: string
  /** What the shrimp has made of a guest. Whoever is cured stays that way. */
  undead?: 'roaming' | 'leaning' | 'cured'
  /** Where they belong, for as long as they are somewhere else. */
  home?: Spot
}

/** One deck. All of them share one grid, with sea between them. */
export interface Deck {
  /** What the signs say. A higher number is further down. */
  number: number
  name: string
  /** Its first row in the grid, and how many rows it has. */
  y: number
  h: number
}

/**
 * One end of a flight of stairs, set in a wall. It is taken from below. The
 * lift is one, too, but nothing leads back to it.
 */
export interface Stairs extends Spot {
  /** The tile below the other end, where it comes out. */
  to: Spot
}

export interface Ship {
  seed: string
  name: string
  width: number
  height: number
  /** Row-major: tiles[y * width + x] */
  tiles: TileKind[]
  /** From the top down. The first one has the player's cabin. */
  decks: Deck[]
  stairs: Stairs[]
  rooms: Room[]
  props: Prop[]
  npcs: Npc[]
  spawn: { x: number; y: number; facing: Dir }
}
