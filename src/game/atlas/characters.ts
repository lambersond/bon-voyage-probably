import { CHAR_H, SWIM_SIZE, TILE } from './constants'
import type { WalkFrame } from './types'
import type { Dir, SpriteKind } from '@/core/types'

export const SPRITES: readonly SpriteKind[] = [
  'player',
  'captain',
  'officer',
  'doctor',
  'cook',
  'bartender',
  'steward',
  'musician',
  'clerk',
  'passengerA',
  'passengerB',
  'passengerC',
  'passengerD',
  'cabinMate',
  'engineer',
  'mechanic',
  'launderer',
  'deckhand',
]

export const DIRS: readonly Dir[] = ['down', 'up', 'left', 'right']

export const WALK_CYCLE: readonly WalkFrame[] = [1, 0, 2, 0]

export const charFrame = (sprite: SpriteKind, dir: Dir, frame: WalkFrame = 0) =>
  (SPRITES.indexOf(sprite) * DIRS.length + DIRS.indexOf(dir)) * 3 + frame

/** Add to a tile's top-left pixel to place a character standing on it. */
export const CHAR_OFFSET = { dx: 0, dy: TILE - CHAR_H - 1 } as const

/** 0 floats, 1 and 2 swim: only the foam around the player moves. */
export const swimFrame = (dir: Dir, frame: WalkFrame, isGreen: boolean) =>
  (Number(isGreen) * DIRS.length + DIRS.indexOf(dir)) * 3 + frame

/** Add to a tile's top-left pixel to place someone who swims in it. */
export const SWIM_OFFSET = {
  dx: (TILE - SWIM_SIZE) / 2,
  dy: TILE - SWIM_SIZE,
} as const
