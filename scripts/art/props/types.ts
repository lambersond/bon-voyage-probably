import type { Img } from '../img'
import type { Color } from '@/game/atlas'

export type PropArt = (img: Img, join: number, v: number, f: number) => void

/** Colors and size of a counter, stage or console. */
export interface Block {
  /** Colors: top surface, its highlight, front, front shadow. */
  top: Color
  lite: Color
  front: Color
  dark: Color
  /** Rows of the raised top edge above the tile. */
  rise: number
  /** Height of the front panel. */
  face: number
}
