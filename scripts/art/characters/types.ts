import type { Img } from '../img'
import type { Color } from '@/game/atlas'

export type View = 'front' | 'back' | 'side'

/** Painting hook. `y` is the top row of the head, so parts follow the bob. */
export type Paint = (img: Img, view: View, y: number, step: number) => void

export interface Look {
  skin: Color
  /** Shade of the skin, for ears, necks and far arms. */
  shade: Color
  /** Leave it out for a bald head. */
  hair?: Color
  shirt: Color
  shirtShade: Color
  sleeve: 'long' | 'short'
  legs: Color
  legShade: Color
  shoes: Color
  /** Rows of trouser before bare leg starts. Default: all of it. */
  shorts?: boolean
  wide?: boolean
  /** Rows taller (+) or shorter (-) than usual. */
  tall?: number
  /** Skirt or long coat over the legs. */
  coat?: Color
  coatShade?: Color
  noEyes?: boolean
  /** Holds both arms out in front. */
  isReaching?: boolean
  /** Painted before the ink outline, so it gets one. */
  shape?: Paint
  /** Painted after the outline: buttons, glasses, patterns. */
  detail?: Paint
}
