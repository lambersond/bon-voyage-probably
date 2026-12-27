/** What a player can carry. The words for each are in core/items. */
export type ItemId =
  | 'jacket'
  | 'sticker'
  /** A copy of the list of guests nobody would miss. */
  | 'names'
  | 'ice'
  /** Gives light for as long as the power is out. */
  | 'glowStick'
  /** The final bill of everybody aboard. */
  | 'bills'
  // On sale in the gift shop.
  | 'toffee'
  | 'mug'
  | 'pillow'
  | 'lobster'
  | 'postcard'
  /** Of the keys that somebody has lost. */
  | 'copy'
  // Left lying around.
  | 'tape'
  | 'glue'
  | 'ladle'
  | 'screwdriver'
  | 'slipper'
  | 'socks'
  | 'whistle'
  | 'maraca'
  | 'brochure'
  | 'photo'
  // Lost by somebody who wants it back.
  | 'trumpet'
  | 'towel'
  | 'wrench'
  | 'keys'
  // For doors, and for what is behind them.
  | 'fork'
  | 'overalls'
  // Carried from one person to another, on the way below and back.
  | 'plate'
  | 'gong'
  | 'diploma'
  | 'form'
  | 'coffee'
  | 'card'
  | 'cleanTowel'
  | 'leftover'
  | 'manual'

/** What a thing is good for. Two with the same quality are equally good. */
export type Quality = 'sticky' | 'metal' | 'soft' | 'loud' | 'flat' | 'key'
