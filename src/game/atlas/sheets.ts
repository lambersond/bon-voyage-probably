import { DIRS, SPRITES } from './characters'
import { CHAR_H, CHAR_W, PROP_H, PROP_W, SWIM_SIZE, TILE } from './constants'
import { EMOTES, ICONS } from './icons'
import { ITEM_IDS } from './items'
import { PROP_COUNT } from './prop-frame'
import { TILE_COUNT } from './tile-index'
import type { Picture, Sheet } from './types'

/** How people stand on a sheet: a row for each, four ways, three frames. */
const PEOPLE = {
  frameWidth: CHAR_W,
  frameHeight: CHAR_H,
  columns: DIRS.length * 3,
  count: SPRITES.length * DIRS.length * 3,
}

export const SHEETS = {
  tiles: {
    key: 'tiles',
    url: '/art/tiles.png',
    frameWidth: TILE,
    frameHeight: TILE,
    columns: 32,
    count: TILE_COUNT,
  },
  props: {
    key: 'props',
    url: '/art/props.png',
    frameWidth: PROP_W,
    frameHeight: PROP_H,
    columns: 16,
    count: PROP_COUNT,
  },
  characters: { key: 'characters', url: '/art/characters.png', ...PEOPLE },
  zombies: { key: 'zombies', url: '/art/zombies.png', ...PEOPLE },
  swimmer: {
    key: 'swimmer',
    url: '/art/swimmer.png',
    frameWidth: SWIM_SIZE,
    frameHeight: SWIM_SIZE,
    columns: DIRS.length * 3,
    count: DIRS.length * 3 * 2,
  },
  icons: {
    key: 'icons',
    url: '/art/icons.png',
    frameWidth: 16,
    frameHeight: 16,
    columns: ICONS.length,
    count: ICONS.length,
  },
  items: {
    key: 'items',
    url: '/art/items.png',
    frameWidth: 16,
    frameHeight: 16,
    columns: ITEM_IDS.length,
    count: ITEM_IDS.length,
  },
  emotes: {
    key: 'emotes',
    url: '/art/emotes.png',
    frameWidth: 16,
    frameHeight: 16,
    columns: EMOTES.length,
    count: EMOTES.length,
  },
} as const satisfies Record<string, Sheet>

export const PICTURES = {
  title: { key: 'title', url: '/art/title.png', width: 240, height: 160 },
  iceberg: { key: 'iceberg', url: '/art/iceberg.png', width: 240, height: 160 },
  rogueWave: {
    key: 'rogueWave',
    url: '/art/rogue-wave.png',
    width: 240,
    height: 160,
  },
  satisfaction: {
    key: 'satisfaction',
    url: '/art/satisfaction.png',
    width: 240,
    height: 160,
  },
  brochure: {
    key: 'brochure',
    url: '/art/brochure.png',
    width: 88,
    height: 72,
  },
} as const satisfies Record<string, Picture>

/** Pixel rectangle of a frame, for drawing a sheet with CSS or canvas. */
export const frameRect = (sheet: Sheet, frame: number) => ({
  x: (frame % sheet.columns) * sheet.frameWidth,
  y: Math.floor(frame / sheet.columns) * sheet.frameHeight,
  w: sheet.frameWidth,
  h: sheet.frameHeight,
})
