import type { Quality } from '../types'

/** The words for something in the bag. */
export interface ItemDef {
  name: string
  /** What it is good for. */
  note: string
  quality?: Quality
  /** What the one who asked for presents says when handed this. */
  gift?: string
  /** How it mends whatever is broken and needs its quality. */
  repair?: string
}
