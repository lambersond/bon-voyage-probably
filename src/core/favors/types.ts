import type { ItemId, PropKind, Quality, Room, RoomKind } from '../types'

/** What anybody can use. A key is only good for its door. */
export type Use = Exclude<Quality, 'key'>

/** Something small, and the room where it is going to lie. */
export interface Loose {
  kind: PropKind
  item?: ItemId
  room: Room
}

/** What somebody would like. */
export interface WishDef {
  /** The id of whoever it is. */
  owner: string
  label: string
  /** Called out to whoever comes near. */
  call: string
}

/** Presents that somebody has promised to people at home. */
export interface GiftsDef extends WishDef {
  /** Why they do not buy them. */
  excuse: string
}

/** What a cabin is full of whose keys have been lost. */
export interface SecretDef {
  /** It lies all over the room. */
  props: PropKind
  text: string
  /** What whoever has seen it can say to the owner, and what that leads to. */
  mention: string
  hush: string
}

/** Something that somebody has lost. */
export interface LostDef extends WishDef {
  item: ItemId
  notice: string
  /** {place} is where it was last seen. */
  ask: string
  /** Said when they get it back, and when they get something as good. */
  thanks: string
  instead: string
  /** Only keys open a door. */
  secret?: SecretDef
}

/** Something that is out of order. */
export interface BrokenDef {
  prop: PropKind
  needs: Use
  label: string
  notice: string
  sign: string
  /** What would mend it. */
  hint: string
}

/** One way to go about a step of an errand, and what comes of it. */
export interface AnswerDef {
  label: string
  hint?: string
  /** Only for whoever has this in the bag, and keeps it. */
  needs?: ItemId
  /** What is said to that, or what happens, page by page. */
  reply?: string[]
  /** What there is to see after that. */
  sight?: string
  minutes?: number
  health?: number
  gets?: ItemId
  gives?: ItemId
  /** What is remembered of it. */
  flag?: string
  /** The step is still to be done. */
  stays?: boolean
}

/** One step of an errand. */
export interface StepDef {
  /** Who it takes. If it takes nobody, it is about the thing of the errand. */
  npc?: string
  /**
   * For the list. {who} is the person and where they are, {where} only where
   * that is, or where the thing is.
   */
  todo?: string
  /** For the list, for as long as the door is locked. */
  locked?: string
  /** What there is to do with the thing, if it isn't the first answer. */
  prompt?: string
  /** What they say, or what there is to see. Any {id} becomes a name. */
  pages: string[]
  answers: AnswerDef[]
}

/** What a step of an errand is about, and what kind of room it is in. */
export interface ThingDef {
  prop: PropKind
  room: RoomKind
  /** What the room is called on that day, and what is written on its door. */
  name?: string
  sign?: string
  isLocked?: boolean
}

/** Something that leads below deck. Whoever asks for it has the first step. */
export interface ErrandDef {
  /** The deck where the crew gets to know the player by it. */
  deck: number
  label: string
  /** Called out to whoever comes near. */
  call: string
  notice: string
  /** The number of steps after which the crew there knows the player. */
  friendsAfter: number
  thing?: ThingDef
  /** Said when a guest who was satisfied gets what they were waiting for. */
  wake?: string
  steps: readonly StepDef[]
}

/** The next step of a favor: in words, and the tiles to walk up to. */
export interface Next {
  hint: string
  tiles: number[]
}
