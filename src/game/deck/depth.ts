import { LAYER } from './constants'

/** Characters stand in front of a prop on the same tile. */
export const depthAt = (footY: number, isPerson: boolean) =>
  LAYER.sorted + footY * 2 + (isPerson ? 1 : 0)
