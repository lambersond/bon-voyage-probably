import { ITEM_ART } from '../items/item-art'
import { ITEM_IDS } from '@/game/atlas'
import type { PropArt } from './types'

const GLINT = `
  ..W..
  ..W..
  WWiWW
  ..W..
  ..W..`

/** Something small on the floor. It glints, or else nobody would see it. */
export const thing: PropArt = (img, _j, v, f) => {
  img.art(ITEM_ART[ITEM_IDS[v]!], 0, 16)
  if (f === 1) img.art(GLINT, 11, 14)
}
