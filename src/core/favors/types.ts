import type { ItemId, PropKind, Quality, Room } from '../types'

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

/** The next step of a favor: in words, and the tiles to walk up to. */
export interface Next {
  hint: string
  tiles: number[]
}
