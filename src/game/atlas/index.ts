/**
 * Lookups for the generated art in public/art. No Phaser import, no DOM.
 * scripts/make-art.ts draws into the frame numbers defined here, so this folder
 * is the only place that knows the sheet layout.
 */
export {
  CHAR_OFFSET,
  charFrame,
  DIRS,
  SPRITES,
  SWIM_OFFSET,
  swimFrame,
  WALK_CYCLE,
} from './characters'
export { CHAR_H, CHAR_W, PROP_H, PROP_W, SWIM_SIZE, TILE } from './constants'
export { emoteFrame, EMOTES, iconFrame, ICONS } from './icons'
export { ITEM_IDS, itemFrame } from './items'
export { JOIN } from './joins'
export { PALETTE } from './palette'
export {
  chairFacing,
  PROP_SPECS,
  propFrame,
  shipPropFrame,
  TOWEL,
} from './prop-frame'
export { frameRect, PICTURES, SHEETS } from './sheets'
export {
  isAnimatedTile,
  shipTiles,
  TILE_ANIM_MS,
  tileFrame,
} from './tile-frame'
export {
  BLOB_MASKS,
  FACE_STYLES,
  TILE_ANIM_FRAMES,
  tileIndex,
} from './tile-index'
export type {
  CapSide,
  Color,
  EmoteName,
  FaceStyle,
  IconName,
  Picture,
  PropFrame,
  PropOptions,
  Sheet,
  TileAt,
  TileOptions,
  WalkFrame,
} from './types'
