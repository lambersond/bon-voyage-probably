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

export interface Ship {
  seed: string
  name: string
  width: number
  height: number
  /** Row-major: tiles[y * width + x] */
  tiles: TileKind[]
  rooms: Room[]
  props: Prop[]
  npcs: Npc[]
  spawn: { x: number; y: number; facing: Dir }
}
