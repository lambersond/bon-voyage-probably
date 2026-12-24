export interface Lookup {
  /** 1 where the player may stand. */
  walk: Uint8Array
  /** Index into ship.rooms plus 1, or 0. Inner rooms win over the deck. */
  room: Uint8Array
}
